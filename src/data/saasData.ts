export interface PlanDefinition {
  name: string;
  price: string;
  color: string;
  /** Limites do plano. Use Infinity para "sem limite". Hoje aplicados no client
   *  (FuncionariosPage/ObrasPage) — ver functions/src/planLimits.ts para o backstop
   *  do lado do servidor. */
  limiteFuncionarios: number;
  limiteLocais: number;
}

export const PLANS: Record<string, PlanDefinition> = {
  bronze: { name: 'Bronze', price: 'R$ 290/mês', color: 'warning', limiteFuncionarios: 10, limiteLocais: 2 },
  prata: { name: 'Prata', price: 'R$ 590/mês', color: 'info', limiteFuncionarios: 50, limiteLocais: 10 },
  ouro: { name: 'Ouro', price: 'R$ 1.290/mês', color: 'indigo', limiteFuncionarios: Infinity, limiteLocais: Infinity },
};
