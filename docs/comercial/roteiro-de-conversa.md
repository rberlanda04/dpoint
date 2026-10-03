# Roteiro de conversa — abordagem, descoberta e objeções

> Kit comercial do piloto · versão 1 · 03/10/2026
> Regra de ouro: **não prometer o que não existe** e **não vender como ponto oficial** (ver
> seção 5 do [perfil de cliente](perfil-cliente-ideal.md)). Na dúvida, "isso ainda não temos,
> está no plano" é melhor que um "sim".

## 1. Abordagem inicial (mensagens curtas)

### 1.1 WhatsApp — com indicação
> Oi, [nome], tudo bem? Sou o Rogério Berlanda, aqui de Curitiba. O [quem indicou] me passou seu
> contato. Desenvolvi um app para construtoras saberem **quem está em cada obra e por quanto
> tempo**, com GPS e foto, direto do celular do pessoal. Estou buscando 3 construtoras para um
> **piloto gratuito de 30 dias em 1 obra**. Topa 20 minutos esta semana para eu entender como vocês
> controlam isso hoje?

### 1.2 LinkedIn — nota de convite (até 300 caracteres)
> Olá, [nome]. Sou de Curitiba e criei um app de registro de presença por obra (QR Code + GPS +
> foto). Estou ouvindo construtoras da região sobre como controlam equipes em vários canteiros.
> Posso te fazer 3 perguntas rápidas?

### 1.3 LinkedIn/WhatsApp — após aceite ou sem indicação
> Obrigado por aceitar. Em resumo: o pessoal lê um QR Code fixado na obra, o celular confere se ele
> está dentro do canteiro pelo GPS e o gestor vê tudo num painel, com exportação para planilha.
> Estou fazendo pilotos gratuitos de 30 dias em 1 obra com construtoras de Curitiba. Faz sentido
> conversarmos 20 min? Tenho [dia/hora] ou [dia/hora].

### 1.4 Follow-up (D+3)
> [nome], volto rapidinho: uma construtora com 4 obras normalmente gasta horas por semana só
> juntando folha de presença. Quero ver se o app reduz isso de verdade — por isso o piloto é
> gratuito. Ainda faz sentido conversar?

### 1.5 Encerramento educado (D+7, última mensagem)
> Entendo que o momento pode não ser agora. Se quiser retomar, é só me chamar. Obrigado!

**Não fazer**: listas de transmissão, mensagens em massa, mais de 2 follow-ups, contatar quem pediu
para não receber.

## 2. Roteiro de descoberta (20 minutos)

Objetivo: entender a dor e decidir se cabe um piloto. **Falar 30%, ouvir 70%.**

### 0–2 min — Abertura
- Agradecer, confirmar 20 min, dizer o objetivo: "quero entender como vocês controlam presença e
  horas nas obras; se fizer sentido, no fim mostro o app em 3 minutos".

### 2–12 min — Situação e dor
1. Quantas obras vocês têm hoje? Quantas pessoas em campo, somando próprios e terceiros?
2. Como sabem, hoje, quem está em cada obra? Quem anota? Em quê (papel, planilha, WhatsApp, relógio)?
3. Vocês têm ponto oficial? Qual (relógio físico, app, folha)? Quem fecha — DP interno ou contador?
4. Quanto tempo por semana alguém gasta juntando e conferindo isso?
5. Já tiveram problema com hora extra contestada, falta não registrada ou "fulano disse que estava
   na obra"? O que aconteceu? Quanto custou?
6. Como vocês apuram o custo de mão de obra de cada obra?
7. E os terceiros/subempreiteiros: vocês controlam quem entra no canteiro?
8. Como é o sinal de celular nas obras? O pessoal tem smartphone?

### 12–15 min — Impacto e decisão
9. Se isso estivesse resolvido, o que mudaria para você? (anote as palavras do cliente)
10. Quem mais participa de uma decisão dessas? (DP, contador, sócio)
11. Já testaram outro sistema? Por que não ficou?

### 15–18 min — Demonstração rápida (somente o que existe)
- Painel da empresa → obra cadastrada → QR Code.
- Celular: ler QR → GPS dentro do raio → foto → check-in.
- Painel atualizando → exportar CSV.
- **Não mostrar**: tela de "Auto check-in" e o check-out automático de 8 h (ver lacunas).

### 18–20 min — Próximo passo
- Se há dor e decisor: "Que tal testarmos 30 dias em 1 obra, de graça? Eu cuido da configuração e
  treino o encarregado." → marcar data de início e enviar a [proposta de piloto](proposta-de-piloto.md).
- Se não há dor: agradecer, pedir indicação ("conhece alguém que sofre mais com isso?").

### Ficha pós-conversa (preencher no mesmo dia)
`Empresa | Nº obras | Nº pessoas | Controle atual | Ponto oficial | Dor principal (palavras do cliente) | Decisor | Objeções | Próximo passo | Data`

## 3. Objeções comuns e respostas

| Objeção | Resposta honesta |
|---|---|
| **"Já temos relógio de ponto / ponto oficial."** | Ótimo, e ele continua. O Ponto de Campo não substitui o ponto oficial: ele mostra **quem está em qual obra**, com GPS e foto, e dá o custo de mão de obra por obra — coisa que o relógio na sede não mostra. |
| **"Isso é homologado pela Portaria 671?"** | Hoje **não**. Por isso a proposta é usar como controle gerencial de presença por obra, ao lado do ponto oficial. A conformidade com a Portaria 671 (REP-P) está no plano do produto; quando sair, vocês serão os primeiros a migrar. Recomendo validar o uso com o seu contador. |
| **"O pessoal não vai querer usar / não tem celular."** | Por isso o piloto é em 1 obra. Funciona no navegador ou instalado como app, sem loja. Se alguém não tiver celular, um encarregado com perfil de administrador consegue registrar a presença por ele (vale como controle de presença da obra, não como ponto do trabalhador). Medimos a adesão no piloto. |
| **"E se não tiver sinal na obra?"** | O registro fica guardado no aparelho e é enviado quando a conexão volta. Se o GPS falhar, o registro entra marcado para revisão, sem travar o trabalhador. |
| **"GPS dá para burlar."** | Dá para dificultar bastante: login individual, raio da obra, precisão do GPS registrada, foto opcional e registros que ninguém consegue editar ou apagar. Não prometo fraude zero — a dupla verificação no servidor ainda está sendo ativada. |
| **"E a LGPD? Foto e localização dos funcionários?"** | A localização é capturada só no momento do registro, não o dia todo (no fluxo padrão). Antes do piloto, entregamos um termo de ciência para os trabalhadores e definimos juntos quanto tempo guardar os dados. (Ver lacunas: termos ainda em elaboração.) |
| **"Quanto custa?"** | O piloto é gratuito. Depois, a ideia é um valor mensal por faixa de funcionários e obras; vamos definir juntos com base no que o piloto mostrar. (Faixas de referência na proposta, marcadas como a validar.) |
| **"Não tenho tempo para implantar."** | Eu configuro tudo: cadastro das obras, QR Code impresso e convite do pessoal. Do seu lado, 1 hora para o treinamento do encarregado. |
| **"Vocês são uma empresa pequena; e se sumirem?"** | Justo. Os dados são exportáveis em CSV a qualquer momento, e no contrato incluímos a entrega de todos os dados em caso de encerramento. |
| **"Integra com a minha folha/ERP?"** | Hoje, por exportação CSV. Integração direta não existe ainda; se for decisivo, quero entender qual sistema vocês usam. |
| **"Já usamos o grupo de WhatsApp e funciona."** | Funciona para avisar; para somar horas por pessoa e por obra no fim do mês, não. Quanto tempo leva o fechamento hoje? |
