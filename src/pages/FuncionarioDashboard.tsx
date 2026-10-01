import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, Calendar, TrendingUp, DollarSign, LogOut, Loader2, ArrowRight } from 'lucide-react';
import { Card, Button, EmptyState, Dialog } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { dataService } from '../utils/gasClient';
import { RegistroPonto, Funcionario } from '../types';
import { db } from '../utils/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { generateId } from '../utils/crypto';

export default function FuncionarioDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [funcionario, setFuncionario] = useState<Funcionario | null>(null);
  const [registros, setRegistros] = useState<RegistroPonto[]>([]);

  // Limite de 8h trabalhadas: dispara um único check-out automático por check-in aberto
  // (chave = id_registro do check-in), mesmo com o componente re-renderizando várias vezes.
  const [showLimitDialog, setShowLimitDialog] = useState(false);
  const [resuming, setResuming] = useState(false);
  const limitTriggeredRef = useRef<string | null>(null);
  const lastAutoCheckoutRef = useRef<RegistroPonto | null>(null);

  useEffect(() => {
    async function loadData() {
      if (!user?.email) return;
      
      const normalizedEmail = user.email.trim().toLowerCase();
      
      // First, find the employee record to get empresa_id for filtering
      let empresaId: string | undefined;
      const emailQuery = query(collection(db, 'funcionarios'), where('email', '==', normalizedEmail));
      const emailSnap = await getDocs(emailQuery);
      if (!emailSnap.empty) {
        empresaId = emailSnap.docs[0].data().empresa_id;
      } else {
        const uidQuery = query(collection(db, 'funcionarios'), where('uid', '==', user.uid));
        const uidSnap = await getDocs(uidQuery);
        if (!uidSnap.empty) {
          empresaId = uidSnap.docs[0].data().empresa_id;
        }
      }
      
      const db_data = await dataService.loadAllData(empresaId);
      
      let loggedFunc = db_data.funcionarios.find((f: any) => 
        f.email && f.email.trim().toLowerCase() === normalizedEmail
      );
      
      if (!loggedFunc) {
        loggedFunc = db_data.funcionarios.find((f: any) => 
          (f as any).uid === user.uid
        );
      }
      
      if (loggedFunc) {
        setFuncionario(loggedFunc);
        const myRecords = db_data.registros.filter((r: any) => r.id_funcionario === loggedFunc!.id_funcionario);
        setRegistros(myRecords);
      }
      setLoading(false);
    }
    
    loadData();
  }, [user]);

  // Calculate stats — roda mesmo antes de `funcionario`/`loading` resolverem (com registros
  // vazios dá 0/null/false), porque hooks não podem vir depois de um return condicional.
  const today = new Date().toISOString().split('T')[0];
  const todaysRecords = registros.filter(r => r.data_hora && r.data_hora.startsWith(today)).sort((a, b) => a.data_hora.localeCompare(b.data_hora));

  let horasHoje = 0;
  let currentInRecord: RegistroPonto | null = null;

  todaysRecords.forEach(r => {
    if (r.tipo === 'Check-in') {
      currentInRecord = r;
    } else if (r.tipo === 'Check-out' && currentInRecord) {
      const inTime = new Date((currentInRecord as RegistroPonto).data_hora).getTime();
      const outTime = new Date(r.data_hora).getTime();
      horasHoje += (outTime - inTime) / 3600000;
      currentInRecord = null;
    }
  });

  // Se tem check-in aberto, soma o tempo até agora
  if (currentInRecord) {
    horasHoje += (new Date().getTime() - new Date((currentInRecord as RegistroPonto).data_hora).getTime()) / 3600000;
  }

  const isWorking = !!currentInRecord;

  // Força um re-render periódico enquanto há um check-in aberto, senão `horasHoje` só seria
  // recalculado quando algo mais mudasse — o componente não tem nenhum outro timer.
  const [, forceTick] = useState(0);
  useEffect(() => {
    if (!isWorking) return;
    const id = setInterval(() => forceTick(t => t + 1), 30000);
    return () => clearInterval(id);
  }, [isWorking]);

  // Limite de 8h: gera um check-out automático (não existe estado de "pausa" no modelo de
  // dados B2B, só Check-in/Check-out) e avisa a pessoa, que pode reabrir o ponto pra
  // continuar em hora extra. Dispara uma única vez por check-in (chave = id_registro).
  useEffect(() => {
    if (!currentInRecord || horasHoje < 8) return;
    const record = currentInRecord;
    if (limitTriggeredRef.current === record.id_registro) return;
    limitTriggeredRef.current = record.id_registro;
    lastAutoCheckoutRef.current = record;

    (async () => {
      try {
        const idRegistro = generateId('REG');
        const autoCheckout: RegistroPonto = {
          id_registro: idRegistro,
          id_funcionario: record.id_funcionario,
          id_local: record.id_local,
          empresa_id: record.empresa_id || '',
          tipo: 'Check-out',
          data_hora: new Date().toISOString(),
          latitude_registro: 0,
          longitude_registro: 0,
          precisao_gps: -1,
          observacao: 'Check-out automático — limite de 8h trabalhadas atingido.',
          nome_funcionario: record.nome_funcionario,
          nome_local: record.nome_local,
          dentro_geofence: false,
          tipo_verificacao: 'Automático (limite 8h)',
          auto: true,
        };
        await dataService.registrarPonto(autoCheckout);
        setRegistros(prev => [autoCheckout, ...prev]);
      } catch (e) {
        console.error('Erro ao registrar check-out automático de limite de 8h:', e);
      }
    })();

    setShowLimitDialog(true);
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification('Limite de 8h atingido', {
          body: 'Seu ponto foi pausado automaticamente ao completar 8 horas. Toque para continuar em hora extra.',
          icon: '/pwa-192x192.png',
          tag: 'shift-8h-limit',
        });
      } catch {}
    }
  }, [horasHoje, currentInRecord]);

  // "Continuar em hora extra": reabre o ponto com um novo check-in no mesmo local.
  const handleContinueOvertime = async () => {
    const previous = lastAutoCheckoutRef.current;
    if (!previous) { setShowLimitDialog(false); return; }
    setResuming(true);
    try {
      const idRegistro = generateId('REG');
      const reopenCheckin: RegistroPonto = {
        id_registro: idRegistro,
        id_funcionario: previous.id_funcionario,
        id_local: previous.id_local,
        empresa_id: previous.empresa_id || '',
        tipo: 'Check-in',
        data_hora: new Date().toISOString(),
        latitude_registro: 0,
        longitude_registro: 0,
        precisao_gps: -1,
        observacao: 'Retomado após limite de 8h — hora extra.',
        nome_funcionario: previous.nome_funcionario,
        nome_local: previous.nome_local,
        dentro_geofence: false,
        tipo_verificacao: 'Automático (hora extra)',
      };
      await dataService.registrarPonto(reopenCheckin);
      setRegistros(prev => [reopenCheckin, ...prev]);
    } catch (e) {
      console.error('Erro ao reabrir o ponto para hora extra:', e);
    }
    setResuming(false);
    setShowLimitDialog(false);
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!funcionario) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Clock className="w-8 h-8" />}
          title="Funcionário não encontrado"
          description="Sua conta não está vinculada a um perfil de funcionário."
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg">
            {funcionario.nome.charAt(0)}
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900">{funcionario.nome}</h1>
            <p className="text-xs text-slate-500">{funcionario.cargo} · Mat: {funcionario.id_funcionario}</p>
          </div>
        </div>
        <button onClick={logout} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer border-0">
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-6 max-w-4xl mx-auto w-full flex-1">
        
        {/* Main Tracker Action Card */}
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 shadow-xl shadow-emerald-500/20 text-white relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <span className={`w-2.5 h-2.5 rounded-full ${isWorking ? 'bg-white animate-pulse' : 'bg-white/50'}`} />
              <span className="text-xs font-bold uppercase tracking-wider text-white/90">
                {isWorking ? 'Turno em Andamento' : 'Fora de Turno'}
              </span>
            </div>

            <div className="mt-4">
              <p className="text-xs text-white/70 font-semibold uppercase mb-1">Horas Hoje</p>
              <div className="text-5xl font-black font-mono tracking-tight">
                {Math.floor(horasHoje)}h {Math.floor((horasHoje % 1) * 60)}m
              </div>
              {isWorking && (
                <p className="text-[11px] text-white/70 mt-1">Encerramento automático ao completar 8h</p>
              )}
            </div>

            <div className="mt-8">
              <button 
                onClick={() => navigate('/checkin')}
                className="w-full bg-white text-emerald-700 font-extrabold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer border-0"
              >
                <MapPin className="w-5 h-5" />
                {isWorking ? 'Fazer Check-out' : 'Fazer Check-in (Começar)'}
                <ArrowRight className="w-5 h-5 opacity-50" />
              </button>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-indigo-600" />
              </div>
              <h3 className="text-[11px] font-bold text-slate-500 uppercase">Dias Trab. (Mês)</h3>
            </div>
            <p className="text-2xl font-black text-slate-800">
              {new Set(registros.filter(r => r.data_hora && r.data_hora.startsWith(today.substring(0, 7))).map(r => r.data_hora.split('T')[0])).size}
            </p>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-amber-600" />
              </div>
              <h3 className="text-[11px] font-bold text-slate-500 uppercase">Registros Totais</h3>
            </div>
            <p className="text-2xl font-black text-slate-800">{registros.length}</p>
          </Card>
        </div>

        {/* History */}
        <div>
          <h3 className="text-sm font-bold text-slate-800 mb-4 px-1">Seus Últimos Registros</h3>
          <div className="space-y-3">
            {registros.slice(-10).reverse().map((r, i) => (
              <Card key={i} className="p-4 border-slate-200 shadow-sm hover:border-emerald-200 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${r.tipo === 'Check-in' ? 'bg-emerald-50' : 'bg-slate-100'}`}>
                      <Clock className={`w-5 h-5 ${r.tipo === 'Check-in' ? 'text-emerald-600' : 'text-slate-500'}`} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{r.tipo}</p>
                      <p className="text-xs text-slate-500">{r.data_hora ? new Date(r.data_hora).toLocaleString('pt-BR') : 'Data inválida'}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-md uppercase">
                      Local: {r.id_local}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
            {registros.length === 0 && (
              <EmptyState title="Nenhum registro" description="Você ainda não bateu o ponto." icon={<Clock className="w-6 h-6" />} />
            )}
          </div>
        </div>

      </div>

      {/* Limite de 8h — o check-out automático já foi registrado; aqui só se decide se reabre */}
      <Dialog
        open={showLimitDialog}
        onClose={() => setShowLimitDialog(false)}
        onConfirm={handleContinueOvertime}
        title="Limite de 8h atingido"
        description="Seu ponto foi encerrado automaticamente ao completar 8 horas trabalhadas. Deseja continuar em hora extra?"
        confirmLabel="Continuar (Hora Extra)"
        cancelLabel="Manter Encerrado"
        loading={resuming}
      />
    </div>
  );
}
