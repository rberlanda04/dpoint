import { useState, useEffect, useCallback, useMemo } from 'react';
import { dataService } from '../utils/gasClient';
import { TrabalhadorAvulso, ObraPessoal, SessaoTrabalho, Compartilhamento, ResumoDiario } from '../types';

interface WorkedInterval {
  start: SessaoTrabalho;
  end: SessaoTrabalho;
}

// 'inicio' e 'pausa_fim' retomam o trabalho; 'fim' e 'pausa_inicio' interrompem.
const RESUME_TYPES = new Set(['inicio', 'pausa_fim']);
const PAUSE_TYPES = new Set(['fim', 'pausa_inicio']);

/**
 * Pareia sessões em intervalos de trabalho efetivo, por obra e em ordem cronológica —
 * em vez de casar o N-ésimo "início" com o N-ésimo "fim" de TODAS as sessões (a
 * implementação anterior), o que embaralhava os pares sempre que havia mais de uma obra
 * no mesmo período ou um check-out esquecido. Sessões de pausa (pausa_inicio/pausa_fim)
 * agora também contam: antes eram silenciosamente ignoradas do cálculo de horas.
 * Um "início" sem "fim" correspondente (turno em andamento, ou registro incompleto) não
 * gera intervalo — não tenta adivinhar uma duração.
 */
function pairWorkedIntervals(sessoes: SessaoTrabalho[]): WorkedInterval[] {
  const byObra = new Map<string, SessaoTrabalho[]>();
  sessoes.forEach(s => {
    const list = byObra.get(s.obra_id) || [];
    list.push(s);
    byObra.set(s.obra_id, list);
  });

  const intervals: WorkedInterval[] = [];
  byObra.forEach(list => {
    const sorted = [...list].sort((a, b) => new Date(a.data_hora).getTime() - new Date(b.data_hora).getTime());
    let open: SessaoTrabalho | null = null;
    for (const s of sorted) {
      if (RESUME_TYPES.has(s.tipo)) {
        open = s;
      } else if (PAUSE_TYPES.has(s.tipo) && open) {
        intervals.push({ start: open, end: s });
        open = null;
      }
    }
  });
  return intervals;
}

function summarizeIntervals(
  intervals: WorkedInterval[],
  obras: ObraPessoal[],
  trabalhador: TrabalhadorAvulso | null,
  filter: (start: SessaoTrabalho) => boolean,
) {
  let horas = 0;
  let ganho = 0;
  const obrasSet = new Set<string>();
  const porObra = new Map<string, { horas: number; ganho: number; nome: string }>();

  for (const { start, end } of intervals) {
    if (!filter(start)) continue;
    const diffMs = new Date(end.data_hora).getTime() - new Date(start.data_hora).getTime();
    if (diffMs <= 0) continue;
    const h = diffMs / (1000 * 60 * 60);
    const obra = obras.find(o => o.id === start.obra_id);
    const valorHora = obra?.valor_hora || trabalhador?.valor_hora || 0;

    horas += h;
    ganho += h * valorHora;
    obrasSet.add(start.obra_id);

    const atual = porObra.get(start.obra_id) || { horas: 0, ganho: 0, nome: obra?.nome || 'Obra desconhecida' };
    atual.horas += h;
    atual.ganho += h * valorHora;
    porObra.set(start.obra_id, atual);
  }

  return { horas, ganho, obrasSet, porObra };
}

export function useWorkerData(trabalhadorId: string | null) {
  const [trabalhador, setTrabalhador] = useState<TrabalhadorAvulso | null>(null);
  const [obras, setObras] = useState<ObraPessoal[]>([]);
  const [sessoes, setSessoes] = useState<SessaoTrabalho[]>([]);
  const [compartilhamentos, setCompartilhamentos] = useState<Compartilhamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!trabalhadorId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [t, o, s, c] = await Promise.all([
        dataService.loadTrabalhador(trabalhadorId),
        dataService.loadObrasPessoais(trabalhadorId),
        dataService.loadSessoesTrabalho(trabalhadorId),
        dataService.loadCompartilhamentos(trabalhadorId),
      ]);
      setTrabalhador(t);
      setObras(o);
      setSessoes(s);
      setCompartilhamentos(c);
    } catch (err) {
      console.error('Erro ao carregar dados do trabalhador:', err);
      setError('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, [trabalhadorId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const refresh = () => loadAll();

  // Pareado uma única vez a partir de TODAS as sessões — os consumidores abaixo filtram
  // por intervalo de data sobre o início de cada intervalo já pareado, em vez de filtrar
  // as sessões cruas antes de parear (o que cortava turnos que atravessam a meia-noite).
  const intervals = useMemo(() => pairWorkedIntervals(sessoes), [sessoes]);

  // Computed: Resumo diário
  const getResumoDiario = useCallback((data: string): ResumoDiario => {
    const { horas, ganho, obrasSet } = summarizeIntervals(
      intervals, obras, trabalhador,
      (start) => start.data_hora.startsWith(data),
    );
    return {
      data,
      horas_trabalhadas: Math.round(horas * 100) / 100,
      ganho_estimado: Math.round(ganho * 100) / 100,
      obras: Array.from(obrasSet),
    };
  }, [intervals, obras, trabalhador]);

  // Computed: Stats for dashboard
  const getStats = useCallback(() => {
    const semanaInicio = new Date();
    semanaInicio.setDate(semanaInicio.getDate() - semanaInicio.getDay());
    semanaInicio.setHours(0, 0, 0, 0);
    const mesInicio = new Date();
    mesInicio.setDate(1);
    mesInicio.setHours(0, 0, 0, 0);

    const semana = summarizeIntervals(intervals, obras, trabalhador, (s) => new Date(s.data_hora) >= semanaInicio);
    const mes = summarizeIntervals(intervals, obras, trabalhador, (s) => new Date(s.data_hora) >= mesInicio);

    // Dias trabalhados no mês (pelo início de cada intervalo)
    const datasComTrabalho = new Set<string>();
    intervals.forEach(({ start }) => {
      if (new Date(start.data_hora) >= mesInicio) {
        datasComTrabalho.add(start.data_hora.split('T')[0]);
      }
    });
    const diasTrabalhados = datasComTrabalho.size;

    // Streak (dias consecutivos trabalhados até hoje) — considera todo o histórico, não só o mês.
    const todasDatas = new Set<string>();
    intervals.forEach(({ start }) => todasDatas.add(start.data_hora.split('T')[0]));
    let streak = 0;
    let checkDate = new Date();
    while (true) {
      const dataStr = checkDate.toISOString().split('T')[0];
      if (todasDatas.has(dataStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        if (streak === 0) break;
        checkDate.setDate(checkDate.getDate() - 1);
      }
    }

    return {
      horasSemana: Math.round(semana.horas * 100) / 100,
      ganhoSemana: Math.round(semana.ganho * 100) / 100,
      horasMes: Math.round(mes.horas * 100) / 100,
      ganhoMes: Math.round(mes.ganho * 100) / 100,
      diasTrabalhados,
      streak,
    };
  }, [intervals, obras, trabalhador]);

  // Computed: Chart data - últimos 30 dias
  const getHorasUltimos30Dias = useCallback(() => {
    const dados: { data: string; horas: number; ganho: number }[] = [];
    const hoje = new Date();

    for (let i = 29; i >= 0; i--) {
      const d = new Date(hoje);
      d.setDate(d.getDate() - i);
      const dataStr = d.toISOString().split('T')[0];
      const resumo = getResumoDiario(dataStr);
      dados.push({ data: dataStr, horas: resumo.horas_trabalhadas, ganho: resumo.ganho_estimado });
    }
    return dados;
  }, [getResumoDiario]);

  // Computed: Ganhos por semana (últimas 12 semanas)
  const getGanhosPorSemana = useCallback(() => {
    const dados: { semana: string; ganho: number; horas: number }[] = [];
    const hoje = new Date();

    for (let i = 11; i >= 0; i--) {
      const inicioSemana = new Date(hoje);
      inicioSemana.setDate(inicioSemana.getDate() - inicioSemana.getDay() - i * 7);
      inicioSemana.setHours(0, 0, 0, 0);
      const fimSemana = new Date(inicioSemana);
      fimSemana.setDate(fimSemana.getDate() + 7);

      const { horas, ganho } = summarizeIntervals(intervals, obras, trabalhador, (s) => {
        const data = new Date(s.data_hora);
        return data >= inicioSemana && data < fimSemana;
      });

      dados.push({
        semana: `${String(inicioSemana.getDate()).padStart(2, '0')}/${String(inicioSemana.getMonth() + 1).padStart(2, '0')}`,
        ganho: Math.round(ganho * 100) / 100,
        horas: Math.round(horas * 100) / 100,
      });
    }
    return dados;
  }, [intervals, obras, trabalhador]);

  // Computed: Distribuição por obra
  const getDistribuicaoPorObra = useCallback(() => {
    const { porObra } = summarizeIntervals(intervals, obras, trabalhador, () => true);
    return Array.from(porObra.entries()).map(([id, v]) => ({
      id,
      nome: v.nome,
      horas: Math.round(v.horas * 100) / 100,
      ganho: Math.round(v.ganho * 100) / 100,
    }));
  }, [intervals, obras, trabalhador]);

  // Computed: Heatmap data para calendário
  const getHeatmapData = useCallback(() => {
    const dados: { data: string; horas: number }[] = [];
    const hoje = new Date();
    const inicioAno = new Date(hoje.getFullYear(), 0, 1);

    for (let d = new Date(inicioAno); d <= hoje; d.setDate(d.getDate() + 1)) {
      const dataStr = d.toISOString().split('T')[0];
      const resumo = getResumoDiario(dataStr);
      if (resumo.horas_trabalhadas > 0) {
        dados.push({ data: dataStr, horas: resumo.horas_trabalhadas });
      }
    }
    return dados;
  }, [getResumoDiario]);

  return {
    trabalhador,
    obras,
    sessoes,
    compartilhamentos,
    loading,
    error,
    refresh,
    getResumoDiario,
    getStats,
    getHorasUltimos30Dias,
    getGanhosPorSemana,
    getDistribuicaoPorObra,
    getHeatmapData,
  };
}
