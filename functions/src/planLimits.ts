/**
 * Cópia autocontida dos limites de plano de src/data/saasData.ts (mesmo motivo do
 * geo.ts nesta pasta: o deploy de Functions não inclui ../../src). Se os limites
 * mudarem lá, replique aqui.
 */
export interface PlanLimits {
  limiteFuncionarios: number;
  limiteLocais: number;
}

export const PLAN_LIMITS: Record<string, PlanLimits> = {
  bronze: { limiteFuncionarios: 10, limiteLocais: 2 },
  prata: { limiteFuncionarios: 50, limiteLocais: 10 },
  ouro: { limiteFuncionarios: Infinity, limiteLocais: Infinity },
};
