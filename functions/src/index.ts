/**
 * Cloud Functions de auditoria e backstop de plano — camada de verificação do lado do
 * servidor que hoje NÃO existe no DPoint (ver auditoria de segurança/regras de negócio).
 *
 * Importante: nenhuma destas funções está deployada. Elas ficam prontas no repositório
 * para revisão e, quando o time decidir ativá-las, o deploy é manual:
 *   cd functions && npm install && npm run deploy
 *
 * Por desenho, elas NÃO bloqueiam a escrita do client (o client continua escrevendo
 * direto no Firestore, como hoje) — rodam *depois* que o documento já existe, como uma
 * camada de auditoria/correção automática. Isso evita qualquer risco de quebrar o fluxo
 * de check-in em produção só por ativar as functions; é um primeiro passo seguro rumo a
 * mover a decisão de geofence para o servidor de verdade (o que exigiria reescrever o
 * fluxo de check-in para chamar uma function callable em vez de escrever direto).
 */

import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { logger } from 'firebase-functions/v2';
import { isWithinRadius, haversineDistance } from './geo';
import { PLAN_LIMITS } from './planLimits';

// Formas mínimas dos documentos que esta função lê — deliberadamente locais (não
// importadas de ../../src/types) porque o pacote de deploy das Functions só inclui esta
// pasta; um import de tipo cruzando essa fronteira funcionaria hoje (é apagado na
// compilação) mas ficaria frágil se algum dia virasse um import de valor por engano.
interface RegistroPontoDoc {
  empresa_id?: string;
  id_funcionario: string;
  id_local: string;
  data_hora: string;
  tipo: 'Check-in' | 'Check-out';
  latitude_registro: number;
  longitude_registro: number;
  precisao_gps: number;
  dentro_geofence?: boolean;
}
interface LocalServicoDoc {
  latitude: number;
  longitude: number;
  raio_metros: number;
}
interface EmpresaDoc {
  plano: string;
}

initializeApp();
const db = getFirestore();

// ─── Auditoria de geofence e sequência de check-in/out ──────────────────────────
//
// Recalcula, a partir dos dados gravados no local de serviço, se o registro realmente
// está dentro do raio — hoje essa decisão é tomada só no navegador do funcionário
// (CheckInPage.tsx), que pode ser enganado por GPS falso. Também confere se o tipo
// (Check-in/Check-out) faz sentido em relação ao registro anterior do mesmo funcionário
// no mesmo local. O resultado vai para /registro_audits/{registroId} — uma coleção
// separada, porque o /registros original é imutável por desenho (ver firestore.rules).
export const auditRegistro = onDocumentCreated('registros/{registroId}', async (event) => {
  const snap = event.data;
  if (!snap) return;
  const registro = snap.data() as RegistroPontoDoc;
  const registroId = event.params.registroId as string;

  const audit: Record<string, unknown> = {
    registroId,
    empresaId: registro.empresa_id || null,
    idFuncionario: registro.id_funcionario,
    idLocal: registro.id_local,
    auditedAt: new Date().toISOString(),
  };

  // Geofence
  try {
    const localSnap = await db.collection('locais').doc(registro.id_local).get();
    if (localSnap.exists) {
      const local = localSnap.data() as LocalServicoDoc;
      const distancia = local.latitude && local.longitude
        ? Math.round(haversineDistance(
            registro.latitude_registro, registro.longitude_registro,
            local.latitude, local.longitude,
          ))
        : null;
      const serverInside = distancia !== null
        ? isWithinRadius(
            registro.latitude_registro, registro.longitude_registro,
            local.latitude, local.longitude,
            local.raio_metros, registro.precisao_gps > 0 ? registro.precisao_gps : 0,
          )
        : null;
      audit.distanceMeters = distancia;
      audit.serverComputedInside = serverInside;
      audit.clientClaimedInside = registro.dentro_geofence ?? null;
      audit.geofenceMismatch = serverInside !== null && serverInside !== (registro.dentro_geofence ?? false);
    } else {
      // Local não cadastrado (ex: QR com coordenadas soltas, ver CheckInPage.tsx) — não dá
      // para validar contra um raio de confiança; sinaliza para revisão manual.
      audit.geofenceMismatch = 'no_local_on_file';
    }
  } catch (e) {
    logger.error('auditRegistro: geofence check failed', e);
  }

  // Sequência check-in/out: pega o registro anterior do mesmo funcionário no mesmo local,
  // no mesmo dia, e confere se o tipo alterna corretamente.
  try {
    const dia = (registro.data_hora || '').slice(0, 10);
    const prevSnap = await db.collection('registros')
      .where('id_funcionario', '==', registro.id_funcionario)
      .where('id_local', '==', registro.id_local)
      .orderBy('data_hora', 'desc')
      .limit(2) // o mais recente é o próprio documento que acabou de ser criado
      .get();
    const docs = prevSnap.docs.filter((d) => d.id !== registroId);
    const anterior = docs[0]?.data() as RegistroPontoDoc | undefined;
    if (anterior && (anterior.data_hora || '').slice(0, 10) === dia) {
      audit.sequenceIssue = anterior.tipo === registro.tipo ? `double_${registro.tipo.toLowerCase()}` : null;
    }
  } catch (e) {
    logger.error('auditRegistro: sequence check failed', e);
  }

  await db.collection('registro_audits').doc(registroId).set(audit, { merge: true });
});

// ─── Backstop de limite de plano ──────────────────────────────────────────────
//
// As Firestore rules não conseguem contar quantos documentos já existem numa coleção
// (não há agregação em security rules), então o limite por plano (ver
// src/data/saasData.ts) só é aplicado no client hoje — um botão desabilitado, não uma
// garantia. Isso reforça a garantia: se uma empresa passar do limite do plano (inclusive
// via chamada direta ao SDK, contornando a UI), o documento excedente é removido e
// registrado para o time comercial revisar, em vez de ficar cobrando por um limite que
// não é de fato aplicado.
function enforcePlanLimit(collectionName: 'funcionarios' | 'locais', limitKey: 'limiteFuncionarios' | 'limiteLocais') {
  return onDocumentCreated(`${collectionName}/{docId}`, async (event) => {
    const snap = event.data;
    if (!snap) return;
    const data = snap.data() as { empresa_id?: string };
    const empresaId = data.empresa_id;
    if (!empresaId) return;

    const empresaSnap = await db.collection('empresas').doc(empresaId).get();
    if (!empresaSnap.exists) return;
    const empresa = empresaSnap.data() as EmpresaDoc;
    const limite = PLAN_LIMITS[empresa.plano]?.[limitKey] ?? Infinity;
    if (!Number.isFinite(limite)) return;

    const countSnap = await db.collection(collectionName)
      .where('empresa_id', '==', empresaId)
      .count()
      .get();

    if (countSnap.data().count > limite) {
      await snap.ref.delete();
      await db.collection('plan_limit_violations').add({
        empresaId,
        collection: collectionName,
        docId: event.params.docId,
        plano: empresa.plano,
        limite,
        countAtViolation: countSnap.data().count,
        detectedAt: new Date().toISOString(),
      });
      logger.warn(`Plan limit exceeded for empresa ${empresaId} on ${collectionName}, removed doc ${event.params.docId}`);
    }
  });
}

export const enforcePlanLimitFuncionarios = enforcePlanLimit('funcionarios', 'limiteFuncionarios');
export const enforcePlanLimitLocais = enforcePlanLimit('locais', 'limiteLocais');
