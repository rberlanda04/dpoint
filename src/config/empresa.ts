// Dados de quem opera o DPoint (controlador dos dados, LGPD). Vêm das variáveis de
// ambiente VITE_EMPRESA_* (ver .env.example). Enquanto não forem preenchidas, as páginas
// legais mostram "[a definir]" — não publique assim.
export const EMPRESA = {
  nome: import.meta.env.VITE_EMPRESA_NOME || 'DPoint',
  razaoSocial: import.meta.env.VITE_EMPRESA_RAZAO_SOCIAL || '',
  cnpj: import.meta.env.VITE_EMPRESA_CNPJ || '',
  email: import.meta.env.VITE_EMPRESA_EMAIL || '',
  cidade: import.meta.env.VITE_EMPRESA_CIDADE || '',
};

export const DATA_TERMOS = '04/10/2026';

export function dadoOuPendente(valor: string): string {
  return valor.trim() || '[a definir]';
}

export const dadosDaEmpresaCompletos = Boolean(EMPRESA.razaoSocial && EMPRESA.cnpj && EMPRESA.email);
