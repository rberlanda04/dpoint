import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import { DATA_TERMOS, EMPRESA, dadoOuPendente, dadosDaEmpresaCompletos } from '../config/empresa';

// Política de privacidade (LGPD) e termos de uso do DPoint. Texto-base escrito a partir do
// que o app realmente coleta (cadastro, GPS, foto, horários); deve passar por revisão
// jurídica antes de publicar. Os dados da empresa vêm de src/config/empresa.ts.
export default function LegalPage({ tipo }: { tipo: 'privacidade' | 'termos' }) {
  const controlador = `${dadoOuPendente(EMPRESA.razaoSocial)}, CNPJ ${dadoOuPendente(EMPRESA.cnpj)}`;
  const contato = dadoOuPendente(EMPRESA.email);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="no-underline"><Logo iconSize="xs" /></Link>
          <nav className="flex gap-4 text-sm">
            <Link to="/privacidade" className="text-slate-600 hover:text-indigo-600">Privacidade</Link>
            <Link to="/termos" className="text-slate-600 hover:text-indigo-600">Termos de uso</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-10">
        {!dadosDaEmpresaCompletos && (
          <div role="alert" className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            Rascunho: faltam os dados da empresa (razão social, CNPJ e e-mail) em <code>VITE_EMPRESA_*</code>.
            Não publique esta página assim.
          </div>
        )}
        <article className="prose prose-slate max-w-none bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 space-y-5 text-slate-700 leading-relaxed">
          {tipo === 'privacidade' ? (
            <>
              <h1 className="text-2xl font-bold text-slate-900">Política de Privacidade</h1>
              <p className="text-sm text-slate-500">Atualizada em {DATA_TERMOS}</p>

              <h2 className="text-lg font-semibold text-slate-900">1. Quem cuida dos seus dados</h2>
              <p>
                O {EMPRESA.nome} é operado por {controlador}. Para empresas clientes, a empresa contratante é a
                controladora dos dados dos seus funcionários e o {EMPRESA.nome} atua como operador, tratando os dados
                só para prestar o serviço contratado. Para trabalhadores autônomos que usam o app por conta própria,
                o {EMPRESA.nome} é o controlador.
              </p>

              <h2 className="text-lg font-semibold text-slate-900">2. Quais dados coletamos</h2>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong>Cadastro:</strong> nome, e-mail, cargo e a empresa a que você pertence.</li>
                <li><strong>Registros de presença:</strong> data e hora de entrada e saída, local de trabalho (obra) e observações.</li>
                <li><strong>Localização (GPS):</strong> latitude, longitude e precisão no momento do registro, para conferir que ele foi feito no local de trabalho. Não acompanhamos sua localização fora do registro.</li>
                <li><strong>Foto de evidência:</strong> quando a empresa exige, a foto tirada no momento do registro.</li>
                <li><strong>Autônomos:</strong> profissão, valor por hora, obras e sessões de trabalho que você mesmo cadastra.</li>
              </ul>
              <p>Não usamos ferramentas de publicidade nem de rastreamento de terceiros.</p>

              <h2 className="text-lg font-semibold text-slate-900">3. Para que usamos</h2>
              <ul className="list-disc pl-6 space-y-1">
                <li>Registrar e comprovar a presença e as horas trabalhadas.</li>
                <li>Gerar relatórios para a empresa (presenças, horas por obra e por equipe).</li>
                <li>Manter a conta funcionando e com segurança (login, prevenção de fraude).</li>
              </ul>
              <p>
                Bases legais (LGPD, art. 7º): execução de contrato, cumprimento de obrigação legal ou regulatória
                da empresa empregadora e legítimo interesse na segurança do registro. A foto e a localização são
                usadas só para comprovar o registro.
              </p>

              <h2 className="text-lg font-semibold text-slate-900">4. Quem vê os seus dados</h2>
              <p>
                Os administradores da sua empresa veem os registros da equipe. Cada funcionário vê só os próprios
                registros. Uma empresa nunca vê os dados de outra. Os dados ficam armazenados no Google Firebase
                (Google Cloud), que atua como suboperador, com servidores que podem estar fora do Brasil (LGPD, art. 33).
              </p>

              <h2 className="text-lg font-semibold text-slate-900">5. Por quanto tempo guardamos</h2>
              <p>
                Os registros de presença são guardados enquanto durar o contrato com a empresa e pelo prazo que
                a legislação trabalhista exigir dela. A conta de autônomo pode ser apagada a qualquer momento.
                Registros não podem ser alterados depois de feitos: correções viram um novo registro de ajuste.
              </p>

              <h2 className="text-lg font-semibold text-slate-900">6. Seus direitos</h2>
              <p>
                Você pode pedir confirmação de tratamento, acesso, correção, anonimização, portabilidade,
                informação sobre compartilhamento e eliminação dos dados, nos limites da lei (LGPD, art. 18).
                Funcionários de empresas clientes também podem fazer o pedido pela própria empresa.
              </p>

              <h2 className="text-lg font-semibold text-slate-900">7. Segurança</h2>
              <p>
                O acesso é protegido por login e por regras que separam cada empresa e cada pessoa. As fotos de
                evidência só são abertas por quem administra a empresa. As conexões usam HTTPS.
              </p>

              <h2 className="text-lg font-semibold text-slate-900">8. Contato e encarregado (DPO)</h2>
              <p>Para qualquer assunto de privacidade: <strong>{contato}</strong>.</p>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-slate-900">Termos de Uso</h1>
              <p className="text-sm text-slate-500">Atualizados em {DATA_TERMOS}</p>

              <h2 className="text-lg font-semibold text-slate-900">1. O serviço</h2>
              <p>
                O {EMPRESA.nome}, operado por {controlador}, é uma ferramenta de <strong>controle de presença em
                campo</strong>: registra entrada e saída com localização e foto e gera relatórios. Ele
                <strong> não é um Registrador Eletrônico de Ponto (REP-P)</strong> nos termos da Portaria MTP
                nº 671/2021 e não substitui o sistema de ponto exigido da empresa empregadora, quando aplicável.
              </p>

              <h2 className="text-lg font-semibold text-slate-900">2. Contas e responsabilidades</h2>
              <ul className="list-disc pl-6 space-y-1">
                <li>Cada pessoa usa a própria conta; não compartilhe sua senha.</li>
                <li>O registro de presença é feito sempre pela própria pessoa: o sistema nunca marca entrada ou saída em seu nome.</li>
                <li>A empresa cliente é responsável pelos dados que cadastra e por informar seus funcionários sobre o uso do app.</li>
                <li>É proibido tentar acessar dados de outras pessoas ou empresas, ou registrar presença em nome de outra pessoa.</li>
              </ul>

              <h2 className="text-lg font-semibold text-slate-900">3. Registros</h2>
              <p>
                Registros não podem ser alterados nem apagados depois de feitos; correções são feitas por um
                novo registro de ajuste, com motivo. A localização e a foto ajudam a comprovar o registro, mas
                dependem do aparelho (sinal de GPS, câmera e permissões).
              </p>

              <h2 className="text-lg font-semibold text-slate-900">4. Planos e cancelamento</h2>
              <p>
                Os planos, preços e limites ficam descritos na proposta ou na página de planos. A empresa pode
                cancelar quando quiser; o prazo para exportar os dados depois do cancelamento fica definido
                na proposta, e depois eles são apagados, salvo obrigação legal de guarda.
              </p>

              <h2 className="text-lg font-semibold text-slate-900">5. Disponibilidade e limitação</h2>
              <p>
                Trabalhamos para manter o serviço no ar, mas ele pode ter interrupções. O {EMPRESA.nome} não
                responde por decisões trabalhistas tomadas pela empresa com base nos relatórios.
              </p>

              <h2 className="text-lg font-semibold text-slate-900">6. Privacidade</h2>
              <p>O uso dos dados pessoais segue a <Link to="/privacidade" className="text-indigo-600">Política de Privacidade</Link>.</p>

              <h2 className="text-lg font-semibold text-slate-900">7. Foro e contato</h2>
              <p>
                Fica eleito o foro da comarca de {dadoOuPendente(EMPRESA.cidade)}. Dúvidas: <strong>{contato}</strong>.
              </p>
            </>
          )}
        </article>
      </main>
    </div>
  );
}
