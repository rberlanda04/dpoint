import React, { forwardRef } from 'react';
import { Flame, Calendar, Clock, Trophy, Zap } from 'lucide-react';

interface AchievementBadge {
  icon: string;
  title: string;
  subtitle: string;
}

function getAchievement(totalHoras: number, streak: number): AchievementBadge {
  if (totalHoras >= 500) return { icon: '🏆', title: 'Lenda do Campo', subtitle: '500h+ acumuladas' };
  if (totalHoras >= 200) return { icon: '⚡', title: 'Veterano DPoint', subtitle: '200h+ acumuladas' };
  if (totalHoras >= 100) return { icon: '🎯', title: 'Mestre da Consistência', subtitle: '100h+ acumuladas' };
  if (totalHoras >= 50) return { icon: '💪', title: 'Trabalhador Dedicado', subtitle: '50h+ acumuladas' };
  if (streak >= 7) return { icon: '🔥', title: 'Semana Perfeita', subtitle: '7 dias seguidos' };
  if (streak >= 3) return { icon: '🌟', title: 'Fogo Aceso', subtitle: `${streak} dias seguidos` };
  return { icon: '🚀', title: 'Primeiro Passo', subtitle: 'Começou a jornada' };
}

function formatHours(h: number): string {
  if (h < 1) return `${Math.round(h * 60)}min`;
  const hours = Math.floor(h);
  const mins = Math.round((h - hours) * 60);
  return mins > 0 ? `${hours}h${mins}min` : `${hours}h`;
}

interface AchievementCardProps {
  profissao: string;
  horasMes: number;
  horasSemana: number;
  streak: number;
  diasTrabalhados: number;
  periodo?: 'semanal' | 'mensal';
  nome?: string;
}

const AchievementCard = forwardRef<HTMLDivElement, AchievementCardProps>(
  ({ profissao, horasMes, horasSemana, streak, diasTrabalhados, periodo = 'mensal', nome }, ref) => {
    const horas = periodo === 'semanal' ? horasSemana : horasMes;
    const achievement = getAchievement(horas, streak);

    return (
      <div
        ref={ref}
        className="w-[380px] bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 rounded-3xl overflow-hidden shadow-2xl shadow-indigo-500/20"
      >
        {/* Header glow */}
        <div className="relative px-7 pt-7 pb-5">
          <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl" />

          <div className="relative flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-400">DPoint</span>
              <span className="ml-2 text-[10px] font-semibold text-slate-500">Work Tracker</span>
            </div>
          </div>

          <div className="relative">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-2xl">{achievement.icon}</span>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">{achievement.title}</span>
            </div>
            <p className="text-[11px] text-slate-400 ml-9">{achievement.subtitle}</p>
          </div>
        </div>

        {/* Main metric */}
        <div className="relative px-7 py-6">
          <div className="text-center">
            <p className="text-6xl font-black text-white tracking-tight font-mono leading-none">
              {formatHours(horas)}
            </p>
            <p className="text-sm font-semibold text-slate-400 mt-2 uppercase tracking-wider">
              Horas {periodo === 'semanal' ? 'esta semana' : 'este mês'}
            </p>
          </div>
        </div>

        {/* Stats row */}
        <div className="relative px-7 pb-5">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl px-4 py-3 border border-white/5">
              <div className="flex items-center gap-2 mb-1">
                <Flame className="w-3.5 h-3.5 text-orange-400" />
                <span className="text-[10px] font-bold text-slate-500 uppercase">Sequência</span>
              </div>
              <p className="text-xl font-bold text-white font-mono">{streak}<span className="text-xs text-slate-500 ml-0.5">d</span></p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl px-4 py-3 border border-white/5">
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[10px] font-bold text-slate-500 uppercase">Dias</span>
              </div>
              <p className="text-xl font-bold text-white font-mono">{diasTrabalhados}<span className="text-xs text-slate-500 ml-0.5">d</span></p>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl px-4 py-3 border border-white/5">
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                <span className="text-[10px] font-bold text-slate-500 uppercase">Média</span>
              </div>
              <p className="text-xl font-bold text-white font-mono">
                {diasTrabalhados > 0 ? formatHours(horas / diasTrabalhados) : '0h'}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative px-7 py-4 border-t border-white/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center border border-slate-600/50">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-300">{profissao}</p>
                {nome && <p className="text-[10px] text-slate-500">{nome}</p>}
              </div>
            </div>
            <p className="text-[10px] text-slate-600 font-medium">dpoint.com.br</p>
          </div>
        </div>
      </div>
    );
  }
);

AchievementCard.displayName = 'AchievementCard';

export default AchievementCard;
