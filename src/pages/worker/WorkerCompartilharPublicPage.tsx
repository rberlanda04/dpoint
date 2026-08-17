import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, Shield, ExternalLink } from 'lucide-react';
import AchievementCard from '../../components/worker/AchievementCard';
import Logo from '../../components/Logo';
import { dataService } from '../../utils/gasClient';
import { Compartilhamento } from '../../types';

export default function WorkerCompartilharPublicPage() {
  const { id } = useParams<{ id: string }>();
  const [compartilhamento, setCompartilhamento] = useState<Compartilhamento | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) return;
    dataService.loadCompartilhamentoById(id)
      .then(c => {
        if (!c) setError(true);
        else setCompartilhamento(c);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 flex items-center justify-center">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin mx-auto" />
          <p className="text-sm text-slate-400">Carregando conquista...</p>
        </div>
      </div>
    );
  }

  if (error || !compartilhamento) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto">
            <Shield className="w-8 h-8 text-red-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white mb-2">Link inválido</h1>
            <p className="text-sm text-slate-400">
              Este compartilhamento não existe ou foi removido.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const c = compartilhamento.conteudo;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 flex flex-col items-center justify-center p-4">
      <div className="mb-8 flex items-center gap-3">
        <Logo iconSize="sm" />
        <span className="text-sm font-bold text-slate-300">DPoint</span>
      </div>

      <AchievementCard
        profissao={c.profissao || 'Trabalhador'}
        horasMes={c.horasMes || 0}
        horasSemana={c.horasSemana || 0}
        streak={c.streak || 0}
        diasTrabalhados={c.diasTrabalhados || 0}
        periodo={c.periodo || 'mensal'}
        nome={c.nome}
      />

      <div className="mt-8 text-center space-y-3">
        <a
          href="/worker"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl transition-all text-sm shadow-lg shadow-indigo-500/20"
        >
          <ExternalLink className="w-4 h-4" />
          Criar minha conta gratuita
        </a>
        <p className="text-xs text-slate-500">
          Registrado com DPoint — Tracker de Trabalho
        </p>
      </div>
    </div>
  );
}
