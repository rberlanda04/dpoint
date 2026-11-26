/**
 * Hora do registro: o celular informa `data_hora` (relógio do aparelho, que o trabalhador
 * pode adiantar ou atrasar) e o servidor carimba `recebido_em` (serverTimestamp, exigido
 * pelas regras do Firestore — o app não consegue escolher esse valor).
 *
 * Guardamos as duas. Este módulo só compara: não altera nenhum registro (são imutáveis).
 * Isto é controle gerencial de presença, não ponto oficial (REP-P, Portaria 671).
 *
 * Sem dependência do Firebase de propósito, para ser testável com `node --test`.
 */

/** Diferença tolerada entre o relógio do aparelho e a chegada no servidor (rede lenta). */
export const LIMITE_DIVERGENCIA_MIN = 5;

/** Converte o que vem do Firestore (Timestamp, Date, string ISO) em ISO; vazio se não houver. */
export function paraIso(valor: unknown): string {
  if (!valor) return '';
  if (typeof valor === 'string') return valor;
  if (valor instanceof Date) return isNaN(valor.getTime()) ? '' : valor.toISOString();
  const comToDate = valor as { toDate?: () => Date };
  if (typeof comToDate.toDate === 'function') {
    const d = comToDate.toDate();
    return d instanceof Date && !isNaN(d.getTime()) ? d.toISOString() : '';
  }
  return '';
}

/**
 * Minutos entre a chegada no servidor e a hora do aparelho (servidor − aparelho).
 * Positivo: o aparelho marcou antes de chegar (normal em poucos segundos; muito = relógio
 * atrasado ou envio offline). Negativo: o aparelho diz uma hora que ainda não tinha
 * chegado — relógio adiantado. `null` quando falta uma das horas (registros antigos).
 */
export function divergenciaMinutos(dataHoraAparelho: string, recebidoEmIso?: string): number | null {
  if (!dataHoraAparelho || !recebidoEmIso) return null;
  const a = new Date(dataHoraAparelho).getTime();
  const s = new Date(recebidoEmIso).getTime();
  if (isNaN(a) || isNaN(s)) return null;
  return Math.round((s - a) / 60000);
}

export type SituacaoHora = 'ok' | 'sem_hora_servidor' | 'offline' | 'divergente';

/**
 * Classifica o registro para o painel do gestor:
 * - `sem_hora_servidor`: registro anterior a esta mudança (não dá para conferir);
 * - `divergente`: aparelho adiantado além do limite (sempre suspeito), ou atrasado além do
 *   limite sem ter sido enviado da fila offline;
 * - `offline`: chegou depois por falta de sinal — atraso esperado, mas vale o gestor ver;
 * - `ok`: dentro do limite.
 */
export function situacaoHora(r: { data_hora: string; recebido_em?: string; enviado_offline?: boolean }): SituacaoHora {
  const dif = divergenciaMinutos(r.data_hora, r.recebido_em);
  if (dif === null) return 'sem_hora_servidor';
  if (dif < -LIMITE_DIVERGENCIA_MIN) return 'divergente';
  if (dif > LIMITE_DIVERGENCIA_MIN) return r.enviado_offline ? 'offline' : 'divergente';
  return 'ok';
}
