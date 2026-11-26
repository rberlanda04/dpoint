# Lacunas do produto — o que falta para vender com segurança

> Kit comercial do piloto · versão 1 · 03/10/2026
> Levantado lendo `src/`, `firestore.rules`, `storage.rules` e `functions/`. Ordem = prioridade.
> P0 = bloqueia o piloto · P1 = bloqueia a venda paga · P2 = bloqueia vender como ponto oficial ·
> P3 = melhora conversão.

## P0 — antes do primeiro piloto

### 1. Remover/neutralizar marcação automática (conflito com o art. 74 da Portaria 671)
- `src/pages/FuncionarioDashboard.tsx`: ao atingir 8 h, grava um **Check-out automático** com
  horário predeterminado (sem GPS) e reabre com check-in de "hora extra". A Portaria veda marcação
  automática com horário predeterminado ou contratual; além disso, "pausar" ao chegar em 8 h pode
  ser lido como restrição de hora extra.
- `src/pages/AutoCheckinPage.tsx`: monitoramento por geofence que **grava check-in mesmo quando o
  aviso é dispensado** (`handlePromptDismiss`).
- **O que fazer**: trocar o check-out automático por **aviso** (notificação "você completou 8 h,
  deseja registrar saída?") ou criar chave por empresa desligada por padrão; tirar o auto check-in
  do menu até ter confirmação explícita do trabalhador.

### 2. Corrigir promessas da landing page e placeholders
- `src/pages/LandingPage.tsx`: "Relatórios Corporativos & CLT … auditoria trabalhista" promete
  conformidade que não existe.
- `src/pages/LoginPage.tsx`: botão de WhatsApp aponta para número de exemplo (`5511999999999`).
- Links "Privacidade" e "Termos" apontam para `#`.

### 3. LGPD mínima: política de privacidade, termos de uso e termo de ciência do trabalhador
- O app coleta **localização e foto de trabalhadores** — dados pessoais; foto pode identificar o
  rosto. Necessário: política de privacidade publicada, termos de uso, contrato/cláusula de operador
  de dados (construtora = controladora), termo de ciência do trabalhador, prazo de retenção e
  processo de exclusão.
- Atenção técnica: em `storage.rules`, **qualquer usuário autenticado** (de qualquer empresa) pode
  ler `/evidencias/{registroId}` se souber o caminho. Para LGPD, restringir leitura à empresa dona.
- Confirmar a região do projeto Firebase (onde os dados ficam) para informar na política.

### 4. Ambiente de produção para o piloto
- Precisa de um ambiente publicado e estável, com o domínio que irá no QR Code. Pelas regras do
  portfólio, **deploy só com autorização explícita do Rogério**.

## P1 — antes de cobrar

> Atualizado em 26/11/2026 (tarefa PC-02). Legenda: ✅ feito no código · 🟡 código pronto, falta
> ação do Rogério · ⏳ pendente de decisão do Rogério (pergunta exata abaixo). Commits só locais.

### 5. Preço e plano definidos — ⏳ decisão do Rogério
- Há planos no código (`src/data/saasData.ts`: Bronze R$ 290 / 10 func / 2 obras; Prata R$ 590 / 50
  / 10; Ouro R$ 1.290 / ilimitado), mas **sem validação de mercado** nem comparação com
  concorrentes. Decidir: por faixa ou por trabalhador ativo; desconto de piloto.
- **Pergunta:** os preços e limites atuais (Bronze/Prata/Ouro acima) valem para a primeira venda,
  ou o preço será por trabalhador ativo/mês (quanto)? Qual o desconto ou condição do piloto?
  Ao decidir, mudar `src/data/saasData.ts` e `functions/src/planLimits.ts` juntos (o `npm test`
  avisa se ficarem diferentes).

### 6. Cobrança — ⏳ decisão do Rogério
- Não há integração de pagamento; a coleção `vendas` é preenchida manualmente pelo super admin e
  não há bloqueio por inadimplência. Para os primeiros clientes: boleto/Pix manual + nota fiscal
  (definir CNPJ/MEI e regime para emitir NF de serviço).
- **Perguntas:** (a) qual CNPJ/MEI emite a nota de serviço e por qual meio (Pix, boleto, qual
  banco)? (b) Em atraso, o que acontece com a conta — só aviso, ou bloqueio de novos cadastros
  depois de quantos dias (o registro de ponto do trabalhador nunca deve ser bloqueado)? Sem essas
  respostas nada foi implementado; integração de pagamento automática não é necessária para os
  primeiros clientes.

### 7. Limites de plano garantidos no servidor — 🟡 código pronto, falta publicar as functions
- Limites de funcionários/obras são aplicados **na interface** e pelo backstop
  `enforcePlanLimitFuncionarios`/`enforcePlanLimitLocais` (`functions/src/index.ts`), que apaga o
  cadastro excedente e registra em `plan_limit_violations`. As Firestore rules não conseguem
  contar documentos, então a garantia no servidor depende das functions.
- Feito: teste de paridade (`tests/functions-paridade.test.ts`, commit `71f2cc4`) — `npm test`
  falha se os limites do servidor se afastarem dos do app. `functions` compila (`npm run build`).
- **Pergunta:** autoriza mudar o projeto Firebase para o plano **Blaze** (pago por uso; Cloud
  Functions exigem) e publicar as functions (`cd functions && npm run deploy`)? Sem isso o limite
  continua só na interface.

### 8. Validação de geofence no servidor — ✅ painel (commit `5bf9298`) · 🟡 falta publicar as functions
- A decisão "dentro/fora da cerca" é tomada no celular e pode ser enganada por GPS falso. A função
  `auditRegistro` recalcula no servidor e grava em `registro_audits`.
- Feito: a tela de registros mostra **"Cerca: servidor discorda"** (com a distância calculada)
  quando celular e servidor divergem, e o CSV ganha a coluna "Cerca conferida no servidor". Regras:
  o admin lista só as conferências da própria empresa; funcionário não lê; ninguém grava pelo app
  (5 testes novos no emulador). Teste de paridade garante que servidor e celular usam a mesma
  fórmula (commit `71f2cc4`).
- Falta: publicar as functions (mesma pergunta do item 7). Até lá a coleção fica vazia e o painel
  simplesmente não mostra o aviso.

### 9. Hora do registro vem do celular — ✅ feito (commit `4817563`)
- Todo registro agora grava as duas horas: `data_hora` (relógio do aparelho) e `recebido_em`
  (`serverTimestamp`). As regras do Firestore **exigem** `recebido_em == request.time` — o app não
  consegue omitir nem forjar a hora do servidor. `enviado_offline` marca o que saiu da fila sem
  sinal.
- O painel marca **"Hora do aparelho diverge"** (aparelho adiantado, ou atrasado mais de 5 min sem
  ter ficado offline) e **"Enviado depois (sem sinal)"**; o CSV ganha hora do servidor, diferença
  em minutos e a conferência. As horas trabalhadas continuam calculadas pela hora do aparelho
  (registros offline precisam dela); a divergência fica visível para o gestor conferir.
- Testes: 7 unitários (`npm test`) + 4 casos novos nas regras (sem hora, hora forjada, hora em
  texto, hora certa). Registros antigos aparecem como "sem hora do servidor".
- Isto **não** é hora legal sincronizada nem REP-P (item 13 continua em aberto).
- Atenção ao publicar as regras: versões antigas do app em cache (PWA) sem `recebido_em` passam a
  ter o registro recusado (vai para a fila offline até atualizar). Publicar app e regras juntos.

### 10. Contrato SaaS e suporte — ⏳ decisão do Rogério / jurídico
- Modelo de contrato de serviço, SLA simples, canal de suporte e procedimento de exportação/
  exclusão de dados no cancelamento.
- Já existe no código: exportação CSV dos registros (com hora do servidor e cerca conferida) e
  exclusão em lote dos registros de uma empresa (`firebaseService`, super admin); os termos
  (`LegalPage.tsx`) deixam o prazo de exportação pós-cancelamento para o contrato.
- **Perguntas:** (a) quem redige/revisa o contrato SaaS e o acordo de operador de dados (LGPD)?
  (b) Qual canal de suporte (e-mail/WhatsApp de qual número) e horário? (c) SLA: qual
  disponibilidade e prazo de resposta prometer? (d) Quantos dias o cliente tem para exportar os
  dados depois de cancelar, antes da exclusão? Nenhum texto jurídico foi escrito.

## P2 — para vender como ponto oficial (REP-P, Portaria MTP nº 671/2021)

Sem estes itens, o produto **não pode** ser oferecido como substituto do controle de jornada de
empresas obrigadas (CLT art. 74, §2º — mais de 20 trabalhadores por estabelecimento):

| # | Requisito | Situação |
|---|---|---|
| 11 | Registro do programa no **INPI** (arts. 78 e 91) | Não existe |
| 12 | **Atestado Técnico e Termo de Responsabilidade** do desenvolvedor (art. 89) | Não existe |
| 13 | **Hora sincronizada com a Hora Legal Brasileira** e relógio exibido na marcação | Usa relógio do celular |
| 14 | **Comprovante de registro** por marcação (art. 79/80): NSR, CNPJ, local, nome e **CPF**, data/hora, hash SHA-256, assinatura; PDF **PAdES** acessível ao trabalhador | Não existe; cadastro nem tem CPF |
| 15 | **NSR** sequencial por estabelecimento | Não existe |
| 16 | **AFD** no leiaute oficial, assinado CAdES (art. 81) | Só CSV livre |
| 17 | **Espelho de Ponto** mensal e **AEJ** (arts. 82–84), com jornada contratual | Só resumo de horas em CSV; não há jornada contratual |
| 18 | Assinaturas com certificado **ICP-Brasil** (art. 88) | Não existe |
| 19 | Sem restrição de marcação (art. 74) | Aviso de pareamento bloqueia o envio; rever |
| 20 | Marcação pelo próprio trabalhador | Admin da empresa consegue criar registro em nome do funcionário; registrar autoria e tratar como ajuste |
| 21 | Tratamento de ajustes (registro de ajuste com motivo, sem alterar a marcação original) | Imutabilidade existe; fluxo de ajuste não |

Alternativa mais curta: **REP-A** (art. 77), que depende de acordo/convenção coletiva — ainda exige
AFD e assinatura ICP-Brasil; avaliar com advogado se compensa para clientes específicos.

## P3 — melhora conversão e retenção

22. **Relatórios por obra** prontos (horas e custo de mão de obra por obra/período), além do CSV.
23. **Jornada contratual e cálculo de horas extras** por funcionário (base para folha).
24. **Integração com folha/ERP** (ao menos layout de importação dos sistemas mais usados pelos
    contadores da região).
25. **Cadastro de terceiros/subempreiteiros** com empresa de origem (hoje o funcionário tem só nome,
    cargo, e-mail e matrícula).
26. **Foto obrigatória configurável** por obra (hoje é opcional e a opção `use_camera_photo` vem
    desligada).
27. **Painel de auditoria** mostrando divergências de geofence e sequência (dados de
    `registro_audits`, quando as functions forem publicadas).
28. Página de vendas própria para construtoras, com depoimento do piloto.

## Resumo — as 3 lacunas mais críticas
1. **Marcação automática (check-out de 8 h e auto check-in)** — conflita com o art. 74 da Portaria
   671; corrigir antes de qualquer piloto.
2. **LGPD e termos** — política de privacidade, termos, termo de ciência e leitura de fotos restrita
   à empresa dona.
3. **Não é REP-P** — sem INPI, comprovante assinado, AFD/AEJ, NSR e hora oficial; vender apenas como
   controle gerencial de presença por obra até isso existir.
