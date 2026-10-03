# Proposta de Piloto — Ponto de Campo

> Kit comercial do piloto · versão 1 · 03/10/2026
> Modelo para adaptar a cada construtora. Trechos entre colchetes são para preencher.
> **Valores marcados com [A VALIDAR] são sugestões**, ainda não testadas com clientes.

---

## Proposta de piloto para [Nome da Construtora]

**De:** Rogério Berlanda — Ponto de Campo, Curitiba/PR
**Para:** [Nome do decisor], [cargo]
**Data:** [data]

### 1. Objetivo
Testar, durante **30 dias em 1 obra**, se o Ponto de Campo reduz o tempo gasto para apurar presença
e horas da equipe e dá visibilidade em tempo real de quem está no canteiro.

### 2. Escopo do piloto
- **1 obra**: [nome/endereço da obra].
- **Até 30 trabalhadores** cadastrados (próprios e/ou terceiros).
- **Até 3 administradores** (ex.: diretor, engenheiro da obra, DP).
- **Duração**: 30 dias corridos, de [data] a [data].
- **Custo para a construtora: R$ 0.**

### 3. O que está incluído
- Cadastro da obra com localização e raio de validação por GPS.
- QR Code da obra impresso e plastificado para fixar no canteiro (fornecido pelo Rogério).
- Convites por link para administradores e trabalhadores.
- Registro de entrada e saída pelo celular (QR Code ou ID da obra), com GPS e foto opcional.
- Painel em tempo real e exportação CSV dos registros e das horas por funcionário.
- Treinamento presencial de até 1 hora com o encarregado/mestre de obras.
- Acompanhamento semanal de 15 minutos (presencial ou chamada).
- Relatório final do piloto com os indicadores da seção 5.

### 4. O que **não** está incluído (transparência)
- **O Ponto de Campo não substitui o ponto oficial da empresa.** Ele ainda não é um REP-P
  registrado e em conformidade com a Portaria MTP nº 671/2021 (não emite comprovante assinado, AFD
  nem AEJ). Durante o piloto, a empresa mantém seu controle de jornada atual. Recomendamos validar o
  uso com o contador ou advogado trabalhista da empresa.
- O **check-in automático por geofence** não será usado no piloto, e o **check-out automático ao
  completar 8 horas** será desativado antes do início [depende de ajuste no produto — ver
  lacunas]; os registros de hora extra serão feitos manualmente pelo trabalhador.
- Integração direta com folha de pagamento/ERP (somente CSV).
- Aplicativo nas lojas (o app é instalado pelo navegador, como PWA).

### 5. Critérios de sucesso (medidos no fim do piloto)

| Indicador | Como medir | Meta sugerida [A VALIDAR com o cliente] |
|---|---|---|
| Adesão | % de dias trabalhados com check-in **e** check-out registrados, por trabalhador | ≥ 80% a partir da 2ª semana |
| Registros válidos | % de registros dentro do raio da obra (campo geofence) | ≥ 90% |
| Tempo de apuração | Horas/semana que o DP ou encarregado gasta juntando presença — antes (medido na semana 0) e depois | Redução de ≥ 50% |
| Divergências detectadas | Nº de casos em que o registro do app diferiu do controle atual (para conferência) | Registrar todos; meta é visibilidade, não número |
| Satisfação do gestor | Nota de 0 a 10: "Quanto você recomendaria continuar?" | ≥ 8 |
| Satisfação do encarregado | Mesma pergunta | ≥ 7 |

**Decisão no dia 30**: se 4 dos 6 indicadores forem atingidos, propomos a continuidade (seção 8).

### 6. O que a construtora precisa fornecer
- Nome e cargo de quem será o **responsável interno** pelo piloto.
- Endereço da obra (e acesso para o Rogério fixar o QR Code e treinar a equipe).
- Lista dos trabalhadores participantes: **nome, função e e-mail** (o e-mail é usado no convite).
  Não é necessário CPF no piloto.
- Celulares com internet para os trabalhadores (ou para o encarregado, nos casos sem celular).
- **Ciência dos trabalhadores** sobre o registro de localização e foto no momento do ponto (modelo de
  termo fornecido pelo Rogério — ver item 7).
- Dados da semana 0 (como é feito hoje e quanto tempo leva) para comparação.
- 15 minutos por semana para o acompanhamento.

### 7. Dados pessoais (LGPD)
- Dados coletados: nome, função, e-mail, data/hora, localização **apenas no momento do registro** e
  foto opcional.
- Finalidade: controle de presença na obra durante o piloto.
- A construtora é a **controladora** dos dados dos seus trabalhadores; o Ponto de Campo atua como
  **operador**.
- Ao final do piloto, se não houver continuidade, os dados são **exportados em CSV e entregues** à
  construtora e depois **excluídos** em até [30] dias, mediante confirmação por escrito.
- Os dados ficam em infraestrutura Google Firebase. [Confirmar região do projeto Firebase antes de
  enviar a proposta.]

### 8. Como o piloto vira contrato
1. **Dia 30** — reunião de resultados com o relatório final.
2. Se aprovado, a construtora escolhe um plano mensal e assina o contrato de serviço (SaaS) com
   termos de uso e acordo de tratamento de dados.
3. Os dados do piloto continuam na conta (sem recadastro).
4. **Condição de piloto**: [A VALIDAR] 30% de desconto nos 3 primeiros meses para quem fechar em até
   15 dias após o fim do piloto, e preço travado por 12 meses.

**Faixas de preço de referência** [A VALIDAR — são os valores hoje cadastrados no sistema, ainda
não testados no mercado; comparar com concorrentes antes de apresentar]:

| Plano | Funcionários | Obras | Mensalidade sugerida |
|---|---|---|---|
| Bronze | até 10 | até 2 | R$ 290 [A VALIDAR] |
| Prata | até 50 | até 10 | R$ 590 [A VALIDAR] |
| Ouro | ilimitado | ilimitado | R$ 1.290 [A VALIDAR] |

Alternativa a testar nas conversas: preço **por trabalhador ativo/mês** com mínimo mensal
[A VALIDAR], que costuma ser mais fácil de comparar com concorrentes de ponto.

- Pagamento: [boleto/Pix mensal, emitido manualmente — não há cobrança automática ainda].
- Fidelidade: sem fidelidade; cancelamento com 30 dias de aviso e exportação completa dos dados.

### 9. Responsabilidades
- **Ponto de Campo**: configurar, treinar, manter o sistema disponível, dar suporte por WhatsApp em
  horário comercial, entregar o relatório final.
- **Construtora**: indicar responsável, garantir ciência dos trabalhadores, manter o ponto oficial,
  participar dos acompanhamentos.

### 10. Aceite
De acordo com os termos deste piloto:

[Nome da Construtora] — [nome e cargo] — data: ___/___/____

Rogério Berlanda — Ponto de Campo — data: ___/___/____

---

### Checklist interno antes de enviar (não enviar esta seção ao cliente)
- [ ] Ambiente de produção disponível para o piloto (deploy depende de autorização explícita do Rogério).
- [ ] Landing page sem as frases "Relatórios Corporativos & CLT" / "auditoria trabalhista" e sem o
      WhatsApp de exemplo `(11) 99999-9999` na tela de login.
- [ ] Política de privacidade e termos de uso publicados (hoje os links apontam para "#").
- [ ] Modelo de termo de ciência do trabalhador pronto.
- [ ] Empresa do piloto criada com o plano adequado ao limite de funcionários/obras.
- [ ] Check-out automático de 8 h desativado ou cliente ciente de que não será usado (hoje não há
      chave para desligar: ver lacunas).
