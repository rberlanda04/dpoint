import React, { useState, useRef, useCallback } from 'react';
import { Share2, Copy, CheckCircle, Calendar, BarChart3, Loader2, AlertTriangle, Trash2, Download, Eye } from 'lucide-react';
import { Card, Button, EmptyState } from '../../components/ui';
import PageHeader from '../../components/layouts/PageHeader';
import AchievementCard from '../../components/worker/AchievementCard';
import { useWorkerAuth } from '../../hooks/useWorkerAuth';
import { useWorkerData } from '../../hooks/useWorkerData';
import { Compartilhamento } from '../../types';
import { dataService } from '../../utils/gasClient';
import { generateId } from '../../utils/crypto';

type Periodo = 'semanal' | 'mensal';

export default function WorkerCompartilharPage() {
  const { trabalhador } = useWorkerAuth();
  const { getStats, compartilhamentos, refresh } = useWorkerData(trabalhador?.id || null);
  const [periodo, setPeriodo] = useState<Periodo>('mensal');
  const [generating, setGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(true);
  const cardRef = useRef<HTMLDivElement>(null);

  const stats = getStats();

  const handleGenerate = async () => {
    if (!trabalhador) return;
    setGenerating(true);
    setError('');

    try {
      const conteudo = {
        profissao: trabalhador.profissao,
        nome: trabalhador.nome,
        periodo,
        horasMes: Math.round(stats.horasMes * 100) / 100,
        horasSemana: Math.round(stats.horasSemana * 100) / 100,
        streak: stats.streak,
        diasTrabalhados: stats.diasTrabalhados,
      };

      const compartilhamento: Compartilhamento = {
        id: generateId('comp'),
        trabalhador_id: trabalhador.id,
        tipo: 'conquista',
        conteudo,
        created_at: new Date().toISOString(),
      };

      await dataService.saveCompartilhamento(compartilhamento);
      await refresh();
    } catch (err) {
      console.error('Erro ao gerar compartilhamento:', err);
      setError('Erro ao gerar compartilhamento. Tente novamente.');
    }
    setGenerating(false);
  };

  const handleCopyLink = useCallback((compartilhamento: Compartilhamento) => {
    const link = `${window.location.origin}/worker/compartilhar/${compartilhamento.id}`;
    navigator.clipboard.writeText(link);
    setCopiedId(compartilhamento.id);
    setTimeout(() => setCopiedId(null), 2000);
  }, []);

  const handleDownload = useCallback(async () => {
    if (!cardRef.current) return;
    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        backgroundColor: '#0f172a',
      });
      const link = document.createElement('a');
      link.download = `dpoint-conquista-${periodo}-${new Date().toISOString().split('T')[0]}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Erro ao baixar imagem:', err);
      setError('Erro ao baixar imagem. Tente novamente.');
    }
  }, [periodo]);

  const handleDelete = async (id: string) => {
    try {
      await dataService.deleteCompartilhamento(id);
      await refresh();
    } catch (err) {
      console.error('Erro ao excluir compartilhamento:', err);
    }
  };

  if (!trabalhador) {
    return (
      <div className="p-6 lg:p-8">
        <EmptyState
          icon={<Share2 className="w-8 h-8" />}
          title="Nada para compartilhar"
          description="Registre suas horas para gerar seu card de conquista."
        />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Compartilhar Conquista"
        subtitle="Gere um card visual com suas horas trabalhadas e compartilhe seu progresso."
      />

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          {error}
        </div>
      )}

      {/* Period selector */}
      <Card className="mb-6">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">Período</h3>
        <div className="grid grid-cols-2 gap-3">
          {([
            { value: 'semanal' as Periodo, label: 'Esta Semana', icon: Calendar, horas: stats.horasSemana },
            { value: 'mensal' as Periodo, label: 'Este Mês', icon: BarChart3, horas: stats.horasMes },
          ]).map(({ value, label, icon: Icon, horas }) => (
            <button
              key={value}
              onClick={() => setPeriodo(value)}
              className={`flex items-center gap-3 p-4 rounded-xl border transition-all cursor-pointer text-left ${
                periodo === value
                  ? 'border-indigo-300 bg-indigo-50/50 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                periodo === value ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'
              }`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">{label}</p>
                <p className="text-xs text-slate-400">{Math.round(horas * 10) / 10}h registradas</p>
              </div>
            </button>
          ))}
        </div>
      </Card>

      {/* Preview */}
      <Card className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-800">Preview do Card</h3>
          <button
            onClick={() => setPreview(!preview)}
            className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 cursor-pointer border-0 bg-transparent"
          >
            <Eye className="w-3.5 h-3.5" />
            {preview ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>

        {preview && (
          <div className="flex justify-center py-4 overflow-x-auto">
            <AchievementCard
              ref={cardRef}
              profissao={trabalhador.profissao}
              horasMes={stats.horasMes}
              horasSemana={stats.horasSemana}
              streak={stats.streak}
              diasTrabalhados={stats.diasTrabalhados}
              periodo={periodo}
              nome={trabalhador.nome}
            />
          </div>
        )}

        <div className="flex gap-3 mt-4">
          <Button
            onClick={handleGenerate}
            disabled={generating}
            className="flex-1"
            icon={generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
          >
            {generating ? 'Gerando...' : 'Gerar Link de Compartilhamento'}
          </Button>
          <Button
            onClick={handleDownload}
            variant="secondary"
            icon={<Download className="w-4 h-4" />}
          >
            Baixar PNG
          </Button>
        </div>
      </Card>

      {/* Shared links list */}
      {compartilhamentos.length > 0 && (
        <Card>
          <h3 className="text-sm font-semibold text-slate-800 mb-3">Links Gerados</h3>
          <div className="space-y-2">
            {compartilhamentos.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                    <Share2 className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">
                      {c.conteudo?.periodo === 'semanal' ? 'Semanal' : 'Mensal'}
                    </p>
                    <p className="text-xs text-slate-400">
                      {new Date(c.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                      {' · '}
                      {c.conteudo?.horasMes || c.conteudo?.horasSemana || 0}h
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleCopyLink(c)}
                    className="p-2 rounded-lg hover:bg-slate-200 cursor-pointer border-0 bg-transparent transition-colors"
                    title="Copiar link"
                  >
                    {copiedId === c.id
                      ? <CheckCircle className="w-4 h-4 text-emerald-500" />
                      : <Copy className="w-4 h-4 text-slate-500" />
                    }
                  </button>
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="p-2 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 cursor-pointer border-0 bg-transparent transition-colors"
                    title="Excluir"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
