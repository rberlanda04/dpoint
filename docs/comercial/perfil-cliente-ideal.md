# Perfil de Cliente Ideal (ICP) — Ponto de Campo

> Kit comercial do piloto · versão 1 · 03/10/2026
> Tudo aqui descreve o que o produto **faz hoje** (conferido no código em `src/`, `firestore.rules`,
> `storage.rules` e `functions/`). O que não existe está em [lacunas-do-produto.md](lacunas-do-produto.md).

## 1. Resumo em uma frase

Construtoras e empreiteiras de pequeno e médio porte de Curitiba e região, com equipes espalhadas
em **2 a 10 obras simultâneas**, que ainda controlam presença em papel, planilha ou grupo de
WhatsApp e não sabem, no fim do dia, **quem esteve em qual obra e por quanto tempo**.

## 2. O que o Ponto de Campo entrega hoje (só o que existe)

| Funcionalidade | Como funciona hoje |
|---|---|
| Registro de entrada/saída pelo celular | O funcionário entra com login próprio (convite por link), lê o **QR Code da obra** ou digita o ID da obra e registra Check-in/Check-out (`/checkin`). |
| Validação por GPS (geofence) | Cada obra tem coordenadas e raio em metros; o registro guarda latitude, longitude, precisão e se estava **dentro ou fora da cerca**. Sem GPS, o registro é aceito mas marcado "Sem GPS — revisão manual". |
| Foto de evidência | Opcional; comprimida e salva no Firebase Storage. Depois de enviada, não pode ser trocada nem apagada. |
| Registros imutáveis | Pelas regras do Firestore, ninguém (nem o admin) edita ou apaga um registro depois de criado. Correção vira um novo registro. |
| Aviso de pareamento | Alerta check-in duplicado ou check-out sem entrada antes de gravar. |
| Painel em tempo real | Métricas e gráficos de presença, horas por funcionário, gestão de funcionários e obras. |
| Gerador de QR Code por obra | O admin cadastra a obra (endereço com autocompletar) e imprime o QR para fixar no canteiro. |
| Exportação CSV | Lista de registros (funcionário, obra, tipo, data/hora, lat/long, precisão, geofence, observação) e resumo de horas por funcionário. Abre direto no Excel (UTF-8 com BOM). |
| Multiempresa | Cada empresa só vê os próprios dados (isolamento por `empresa_id` nas regras de segurança). |
| Convites por link | Admin convida administradores e funcionários; o link expira. |
| Limite de 8 h | Ao completar 8 h, o app gera um check-out automático e oferece "continuar em hora extra". **Atenção: ver seção 5 — isso conflita com a Portaria 671.** |
| Fila offline | Se a internet cair, o registro fica guardado no aparelho e é enviado quando a conexão volta. |
| PWA bilíngue | Instala como app no celular (Android/iPhone) sem loja; português e inglês. |
| Planos no sistema | Bronze (até 10 funcionários / 2 obras), Prata (50 / 10), Ouro (ilimitado). Preços no código são **placeholders a validar**. |

## 3. Quem compra

### Perfil da empresa
- **Segmento**: construtora residencial/comercial de pequeno e médio porte, empreiteira de mão de
  obra, instaladora (elétrica, hidráulica, drywall, esquadrias), empresa de manutenção predial ou
  de infraestrutura (pavimentação, redes) com equipes externas.
- **Porte**: 15 a 150 trabalhadores em campo; faturamento típico de PME.
- **Obras simultâneas**: 2 a 10 (abaixo de 2, o problema é pequeno; acima de 20, já costuma ter
  sistema contratado).
- **Região**: Curitiba e Região Metropolitana (São José dos Pinhais, Pinhais, Colombo, Araucária,
  Campo Largo, Fazenda Rio Grande) — para o Rogério conseguir visitar a obra no piloto.
- **Maturidade digital**: usa WhatsApp e planilha; o mestre de obras tem smartphone; pelo menos
  parte da equipe tem celular Android com dados móveis.

### Quem decide e quem usa
| Papel | Interesse principal |
|---|---|
| Sócio/diretor (decisor) | Custo de mão de obra por obra, passivo trabalhista, "saber se o pessoal está lá". |
| Engenheiro(a) de obra / gerente de obras (influenciador) | Saber quem está no canteiro sem ligar para o mestre; apropriar horas por obra. |
| RH / DP / contador externo (influenciador e possível veto) | Fechamento de folha, horas extras, **conformidade legal do ponto**. |
| Mestre de obras / encarregado (usuário-chave) | Não perder tempo; não virar "fiscal" da equipe. |
| Trabalhador (usuário final) | Simplicidade, sem gastar dados nem bateria, prova de que trabalhou. |

## 4. Dores que o produto resolve (e como)

| Dor | Como aparece | O que o Ponto de Campo faz |
|---|---|---|
| Ponto em papel/planilha | Folha de presença preenchida no fim da semana, letra ilegível, retrabalho do DP. | Registro digital com data, hora e local; CSV pronto para o DP. |
| Horas extras sem controle | Horas "de cabeça", discussões no pagamento. | Horas por funcionário e por obra no painel; check-in de hora extra separado após 8 h. |
| Fraude de presença ("colega bate por mim", "estava em outra obra") | Gestor longe do canteiro, sem evidência. | Login individual + GPS com raio + foto opcional + registro imutável. |
| Não saber quem está em qual obra | Ligações para o mestre; alocação feita no escuro. | Painel em tempo real por obra. |
| Custo de mão de obra por obra | Rateio estimado, margem da obra desconhecida. | Registros por obra exportáveis para planilha de custo. |
| Controle de terceiros/subempreiteiros no canteiro | Construtora responde subsidiariamente e não sabe quem entrou. | Cadastro dos trabalhadores de terceiros e registro de presença por obra (uso de **controle de presença**, não de ponto trabalhista — ver seção 5). |

## 5. Portaria MTP nº 671/2021 — o que exige e o que atendemos (leitura obrigatória antes de vender)

### 5.1 Quando o controle de ponto é obrigatório
- **CLT art. 74, §2º** (redação da Lei 13.874/2019): registro de entrada e saída é obrigatório para
  estabelecimentos com **mais de 20 trabalhadores**. O registro pode ser manual, mecânico ou
  eletrônico.
- **CLT art. 74, §3º**: trabalho fora do estabelecimento é registrado em ficha/papeleta ou
  registro eletrônico em poder do empregado.
- **CLT art. 74, §4º**: ponto por exceção é permitido por acordo individual ou coletivo.
- Se a empresa adota **ponto eletrônico**, ele precisa seguir a Portaria 671/2021, que prevê três
  tipos de registrador (art. 75): **REP-C** (relógio físico certificado pelo Inmetro), **REP-A**
  (alternativo, só com acordo/convenção coletiva) e **REP-P** (programa em servidor ou nuvem).

### 5.2 O que a Portaria exige de um REP-P (sistema por programa) — e a situação do Ponto de Campo

| Exigência (artigo) | O que pede | Ponto de Campo hoje |
|---|---|---|
| Registro no INPI (arts. 78 e 91) | Certificado de registro do programa de computador no INPI. | **Não atende.** Não há registro. |
| Atestado Técnico e Termo de Responsabilidade (art. 89) | Emitido pelo desenvolvedor, assinado eletronicamente por pessoa física, declarando conformidade. | **Não atende.** |
| Fidelidade das marcações (art. 74) | Vedado: restringir horários de marcação; **marcação automática** com horário predeterminado ou contratual; exigir autorização prévia para hora extra; qualquer dispositivo que altere dados registrados. | **Parcial / conflito.** Registros imutáveis (bom). Mas o **check-out automático ao atingir 8 h** e o **check-in automático por geofence** (tela "Auto check-in", que grava a entrada mesmo se o aviso for dispensado) são marcações automáticas. O bloqueio por aviso de pareamento pode ser lido como restrição de marcação. Admin da empresa consegue criar registros em nome do funcionário. |
| Hora confiável | Horário sincronizado com a Hora Legal Brasileira; relógio exibido no momento da marcação. | **Não atende.** A data/hora vem do **relógio do celular** (`new Date()`), que o usuário pode alterar. |
| Comprovante de registro (arts. 79 e 80) | Para cada marcação: título, **NSR** (número sequencial por estabelecimento), empregador e CNPJ, local, **nome e CPF** do trabalhador, data e hora, identificação do REP, **hash SHA-256**, assinatura eletrônica; em PDF assinado **PAdES**, com acesso ao trabalhador após cada marcação (disponível por pelo menos 48 h). | **Não atende.** Não há comprovante, NSR, CPF no cadastro, hash nem assinatura. |
| AFD — Arquivo Fonte de Dados (art. 81) | Arquivo no leiaute oficial, assinado (CAdES, .p7s destacado), entregue quando solicitado pela fiscalização. | **Não atende.** Só CSV livre. |
| Programa de Tratamento: Espelho de Ponto e AEJ (arts. 82 a 84) | Espelho mensal (identificação, jornada contratual, marcações, horas) e Arquivo Eletrônico de Jornada no leiaute oficial, assinado. | **Não atende.** Há resumo de horas em CSV, sem jornada contratual, sem AEJ. |
| Disponibilização à fiscalização (art. 85) | Entregar arquivos em até 2 dias quando solicitado. | Exportação CSV existe, mas não nos formatos oficiais. |
| Certificados ICP-Brasil (art. 88) | Assinaturas com certificado ICP-Brasil. | **Não atende.** |
| Marcação offline | Permitida (não obrigatória); deve ser enviada ao reconectar. | **Atende parcialmente** (fila offline local). |
| Geolocalização e foto | Não são exigidas pela Portaria. | Diferencial, mas exigem cuidado com a LGPD. |

### 5.3 Conclusão honesta
**Hoje o Ponto de Campo NÃO é um REP-P em conformidade com a Portaria 671 e não pode ser vendido
como "ponto eletrônico oficial" ou "ponto que substitui o relógio/REP"** para empresas obrigadas a
controlar jornada. Também não deve ser apresentado como "auditoria trabalhista" ou "relatório CLT",
como diz hoje a landing page (corrigir antes de enviar o link a prospects).

**Como vender de forma regular no piloto:**
1. **Controle gerencial de presença por obra**, complementar ao ponto oficial que a empresa já usa
   (REP físico, outro app certificado ou papel). Valor: saber quem está em cada obra, custo de mão
   de obra por obra, evidência com GPS e foto, conferência do ponto oficial.
2. **Controle de presença de terceiros e subempreiteiros** no canteiro (não são empregados da
   construtora, então não é ponto trabalhista dela).
3. **Empresas ou estabelecimentos com até 20 trabalhadores**, onde o registro não é obrigatório —
   mesmo assim, deixar claro que o registro não tem o valor de prova de um REP certificado, e
   desligar o check-out automático de 8 h.

Em todos os casos: **recomendar que o cliente valide o uso com o contador ou advogado
trabalhista**. A frase "não substitui o seu ponto oficial" deve estar na proposta.

### 5.4 Fontes consultadas (03/10/2026)
- Portaria MTP nº 671/2021, arts. 73 a 96 — texto em [Normas Legais](https://www.normaslegais.com.br/legislacao/portaria-mtp-671-2021.htm)
- MTE — [Perguntas e Respostas sobre REP (Portaria 671/2021)](https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/fiscalizacao-do-trabalho/Perguntas%20e%20Respostas%20REP)
- [Pontotel — resumo da Portaria 671](https://www.pontotel.com.br/portaria-671/)
- CLT, art. 74 (redação da Lei 13.874/2019)

> Este material não é parecer jurídico. Antes de vender como ponto oficial, validar com advogado
> trabalhista.

## 6. Sinais de bom e de mau encaixe

**Bom encaixe (priorizar)**
- 3 ou mais obras ativas, gestor que "vive no carro" entre canteiros.
- Já teve problema com hora extra contestada ou presença falsa.
- Usa subempreiteiros e quer saber quem entra no canteiro.
- Tem ponto oficial (ou papel) mas não tem visão por obra.
- Decisor acessível e disposto a testar em 1 obra.

**Mau encaixe (por enquanto)**
- Quer trocar o ponto oficial já no piloto e exige conformidade com a Portaria 671.
- Equipe sem celular ou obra sem sinal nenhum por longos períodos.
- Mais de 300 trabalhadores com sistema de RH integrado (exige integrações que não existem).
- Obras públicas que exigem relatório em formato específico do contratante.
