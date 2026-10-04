/**
 * Upload de fotos de evidência para o Firebase Storage.
 * Fallback: retorna o próprio data URL caso o Storage não esteja disponível,
 * garantindo que o registro nunca seja perdido por falha no upload.
 */

import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';

/**
 * Faz upload de uma foto (data URL JPEG) para o Storage.
 * @param dataUrl Imagem em formato data URL (base64)
 * @param registroId ID do registro de ponto associado
 * @param dono De quem é a foto: a empresa (registro B2B) ou o próprio trabalhador avulso
 *   (B2C). Define a pasta, e as regras do Storage só deixam a própria empresa/pessoa ler.
 * @returns URL pública da foto, ou o data URL original em caso de falha
 */
export type DonoEvidencia = { empresaId: string } | { uid: string };

export function caminhoEvidencia(registroId: string, dono: DonoEvidencia): string {
  const pasta = 'empresaId' in dono ? dono.empresaId : `pessoal/${dono.uid}`;
  return `evidencias/${pasta}/${registroId}.jpg`;
}

export async function uploadPhotoEvidence(dataUrl: string, registroId: string, dono: DonoEvidencia): Promise<string> {
  try {
    const semDono = 'empresaId' in dono ? !dono.empresaId : !dono.uid;
    if (!import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || semDono) {
      return dataUrl;
    }
    const photoRef = ref(storage, caminhoEvidencia(registroId, dono));
    await uploadString(photoRef, dataUrl, 'data_url');
    return await getDownloadURL(photoRef);
  } catch (error) {
    console.warn('Falha no upload da foto para o Storage. Usando data URL como fallback.', error);
    return dataUrl;
  }
}
