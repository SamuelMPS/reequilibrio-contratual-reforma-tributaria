# Reequilíbrio contratual na Reforma Tributária

Aplicação local e gratuita para repactuação, reajuste e reequilíbrio de
contratos administrativos na transição da Reforma Tributária. Roda na sua
máquina com um comando, sem conta, sem e-mail, sem banco e sem rede
externa. Valores em centavos inteiros, premissa nunca presumida, memória
de cálculo com fundamento em cada resultado.

Fiz para um problema concreto: a partir de 01/03/2027 a CBS e as novas alíquotas do IBS
passam a valer sobre contratos em execução, e gestor, fiscal de contrato
e contratada precisam separar três coisas que não se misturam —
repactuação por custo de mão de obra, reajuste por índice contratual e
reequilíbrio pela alteração tributária — e provar a variação pela carga
tributária efetiva, com créditos, não pela alíquota nominal.

> Ferramenta educacional e de apoio ao cálculo. **Não é parecer jurídico
> nem fiscal**, não decide elegibilidade nem substitui a leitura do
> contrato e da legislação vigente. Sem garantia, nos termos da licença
> MIT. Manutenção por hobby, sem suporte.

| | |
|---|---|
| **Faz** | Classifica o instrumento pela causa declarada; reequilibra pelo BDI com CBS/IBS por fora; compara a carga efetiva antes e depois; calcula o crédito presumido de 2027 com enquadramento declarado. |
| **Não faz** | Não decide elegibilidade, não apura crédito, não emite nem valida documento fiscal e não modela base de importação, margem financeira importada nem base de seguros (detalhe em [limites](#o-que-não-faz--limites)). |
| **Roda** | Local, com Node ≥ 20 e `npm start`. Sem conta, sem banco, sem rede externa; nada fica salvo. |

**Índice:** [O que faz](#o-que-faz) · [O que não faz — limites](#o-que-não-faz--limites) ·
[Fluxo e módulos](#fluxo-e-módulos) · [Fundamento e fontes](#fundamento-e-fontes) ·
[Como rodar](#como-rodar) · [Como atualizar](#como-atualizar) · [Estado](#estado)

## O que faz

1. **Classifica o instrumento** pela causa declarada: alteração
   tributária é reequilíbrio (LC 214/2025, arts. 373 a 376; Lei
   14.133/2021, arts. 124, II, "d", e 134); custo de mão de obra em
   serviço contínuo com dedicação exclusiva é repactuação (art. 135);
   índice previsto no contrato é reajuste em sentido estrito (art. 136).
   Sem a declaração que o instrumento exige, a resposta é
   "não confirmado", não um chute.
2. **Reequilibra pelo BDI**, na fórmula do Acórdão TCU 2622/2013, com
   tributos por dentro declarados por quem usa e CBS/IBS por fora. Em
   contrato público de 2027, de março em diante, aplica CBS de 10,4%
   (referência de 10,5% da Resolução do Senado nº 61/2026 menos 0,1 p.p.)
   com redutor uniforme de 39,7% sobre CBS, IBS estadual e IBS municipal
   nas compras da administração direta, autarquias e fundações, inclusive
   importações (Ato Conjunto RFB/CGIBS nº 29/2026, art. 6º), com
   arredondamento ao milésimo de p.p. (art. 7º): CBS de 6,271% + IBS de
   0,030% estadual + 0,030% municipal = 6,331% no caso geral, fora da
   base do ISS (LC 214/2025,
   art. 12, § 2º, V). Exceções declaradas do art. 472, parágrafo único
   (fornecedor do Simples/MEI, compra presencial com dispensa) ficam sem
   redutor, e isso sai escrito no resultado. Janeiro e fevereiro de
   2027 mantêm o regime anterior. Itens em quantidade e custo base,
   impacto global, índice de reajuste em coluna própria, CSV e impressão.
3. **Compara a carga tributária efetiva** antes e depois: débito menos
   crédito aproveitável, sobre a base econômica, com o sentido da
   variação e a consequência processual — pedido da contratada se a
   carga sobe, revisão de ofício se desce. Crédito não declarado para a
   conta; crédito zero se declara zero.
4. **Calcula o crédito presumido de 2027 do adquirente** quando o
   enquadramento é declarado: TAC/MEI (Portaria nº 16/2026: CBS de
   4,48% e IBS de 0,054%) ou produtor rural por grupo (Portaria
   nº 17/2026: grupo 1, 2,32%/0,022%; grupo 2, 2,59%/0,025%; grupo 3,
   4,36%/0,040%; grupo 4, 4,08%/0,038%; integrado, 1,58%/0,015%; regra
   geral, 3,12%/0,029%), pela fórmula CP = (VO × C) ÷ (1 + C) por
   tributo. Sem declaração, não calcula; ano fora de 2027, não calcula.
   O resultado não preenche os créditos da carga efetiva
   automaticamente: só entra se declarado e comprovado, lançado
   manualmente por quem usa. Exemplos sobre R$ 10.000: TAC/MEI gera CBS
   de R$ 428,79 e IBS de R$ 5,40; produtor rural grupo 3 gera CBS de
   R$ 417,78 e IBS de R$ 4,00.

## O que não faz — limites

- **Não decide elegibilidade jurídica.** Se o contrato está no regime
  especial dos arts. 373 a 376, no regime geral da Lei 14.133/2021 ou
  fora do escopo é leitura do caso concreto. A aplicação classifica pela
  causa declarada e calcula; não julga.
- **Não apura crédito por você.** Crédito aproveitável, estoque, regime
  da contratada e repasse entram declarados. Crédito perdido por omissão
  da contratada não é transferido à Administração por esta conta. O
  crédito presumido de 2027 (item 4) só é calculado com enquadramento
  declarado, não decide se ele cabe no caso concreto e não é lançado
  automaticamente na carga efetiva.
- **Base de importação, margem financeira importada e base de seguros
  não são modeladas.** O redutor de 39,7% alcança importações, mas a
  composição da base de importação de bens materiais (Ato Conjunto
  RFB/CGIBS nº 19/2026), a margem presumida na importação de serviços
  financeiros remunerados por margem (Ato Conjunto RFB/CGIBS
  nº 14/2026) e a base de seguros com receitas financeiras de ativos
  garantidores de provisões técnicas (Ato Conjunto RFB/CGIBS
  nº 23/2026) ficam fora desta conta: base, valores e percentuais de
  entrada são declarados por quem usa, e o resultado de importação
  declarada traz esse limite escrito.
- **Documento fiscal e recolhimento não são modelados** (Atos
  Conjuntos RFB/CGIBS nº 12, 15 e 27/2026 e Atos Técnicos Conjuntos
  nº 15, 16 e 17/2026): não emite documento, não valida XML/leiaute e
  não usa a NT SE/CGNFS-e nº 008 v1.03 da NFS-e (Ato Técnico
  nº 15/2026), a NT 2025.002-RTC v1.61 da NF-e modelo 55/NFC-e
  modelo 65 (Ato Técnico nº 16/2026) nem os manuais/OpenAPI do split
  payment (Ato Técnico nº 17/2026: Guia Introdutório 1.0.0, Manual de
  Integração e Documento OpenAPI 1.2.0, Manual de Operações, de
  Segurança e de Tempos 1.1.0). Também não cobre emissão, eventos ou
  cancelamento dos 18 documentos fiscais eletrônicos do Ato nº 12/2026
  (208 artigos, da NF-e modelo 55 à NF-e ABI modelo 77, com DeRE).
  Pelo Ato nº 27/2026, que altera o Ato nº 4/2026, a obrigatoriedade
  de DF-e começa em **01/03/2027** nos fornecimentos de bens
  imateriais fora da lista da LC 116/2003 e sem incidência de ICMS, na
  cobrança de taxas e receitas pelo condomínio edilício, nas locações
  de bens móveis e nas locações, cessões onerosas e arrendamentos de
  bens imóveis (ressalvada a alínea "d" do Ato nº 4/2026) e para o
  Simples Nacional não optante pelo regime regular — inclusive quando
  a contratada é do Simples. O recolhimento transitório de janeiro a
  outubro de 2027 do Ato nº 15/2026 (saldo estimado e saldo a
  recolher, com prazos próprios) não é calculado: resultado de
  janeiro/fevereiro de 2027 é de carga/regime, não de vencimento nem
  de documento. A nota acompanha o resultado de 2027 na tela, na
  impressão/PDF e no CSV.
- **Redutor de compras públicas só está fixado para 2027.** Para outro
  ano, o percentual por fora informado é estimativa declarada, e o
  resultado diz isso.
- **Alíquotas de transição de 2028 em diante** não são projetadas aqui;
  o campo de CBS/IBS por fora aceita o percentual que você declarar.
- **Repactuação e reajuste não são calculados em detalhe**: a aplicação
  classifica o instrumento e separa o índice em coluna própria no
  reequilíbrio. Planilha de custo de mão de obra e série histórica do
  índice são do seu processo.
- **Efeito indireto** de preço de fornecedor não entra na conta de
  primeira ordem dos arts. 373 a 376.

## Fluxo e módulos

```mermaid
flowchart TD
  A["Tela — public/index.html<br/>usuário declara causa, BDI, itens,<br/>créditos e enquadramento"] --> B["src/server.mjs<br/>loopback, rotas /api/*"]
  B --> C["src/contratos.mjs<br/>instrumento, BDI, reequilíbrio,<br/>carga efetiva, vigência jan–fev/2027"]
  B --> D["src/credito-presumido-2027.mjs<br/>TAC/MEI e produtor rural<br/>(Portarias nº 16 e 17/2026)"]
  C --> E["src/aliquotas-2027.mjs<br/>CBS/IBS e redutor de 39,7%<br/>(Ato Conjunto nº 29/2026)"]
  C --> F["Resultado na tela<br/>memória de cálculo +<br/>observações de limite"]
  D --> F
  F --> G["CSV"]
  F --> H["Imprimir / PDF"]
```

Como uma operação atravessa o sistema:

1. **Instrumento.** Na seção 1 da tela, o usuário declara a causa da
   variação e, quando cabível, dedicação exclusiva ou índice previsto no
   contrato. `classificarInstrumento` (`src/contratos.mjs`, rota
   `/api/instrumento`) responde repactuação, reajuste, reequilíbrio ou
   "não confirmado" — sem a declaração exigida, não chuta.
2. **Reequilíbrio.** Na seção 2, declara tributos por dentro (original e
   remanescente), ano e mês da competência, ISS, tipo de contratante,
   exceção Simples/MEI, índice de reajuste e os itens (quantidade e custo
   base). `rebalanceContract` (rota `/api/reequilibrio`) calcula o BDI
   original e o reequilibrado; o CBS/IBS por fora de contrato público de
   2027 vem de `tributoPorForaContratoPublico` com os parâmetros de
   `src/aliquotas-2027.mjs`. Janeiro e fevereiro de 2027 mantêm o regime
   anterior (`VIGENCIA_REFORMA`, em `src/contratos.mjs`).
3. **Carga efetiva.** Na seção 3, declara débitos, créditos aproveitáveis
   e base econômica, antes e depois. `compararCargaEfetiva` (rota
   `/api/carga-efetiva`) para sem a declaração de crédito: crédito zero
   se declara zero.
4. **Crédito presumido.** Ainda na seção 3, declara valor da operação e
   enquadramento (TAC/MEI ou grupo rural). `calcularCreditoPresumido2027`
   (rota `/api/credito-presumido-2027`) não calcula sem enquadramento e
   não lança o resultado na carga efetiva: quem usa confere e lança
   manualmente, se declarado e comprovado.
5. **Saída e limite.** O resultado sai na tela com memória de cálculo e
   observações legais — é nelas que os limites acima são declarados,
   inclusive a nota de documento fiscal e recolhimento e o limite de
   base de importação, margem financeira e seguros. O CSV
   (`reequilibrio-contratual.csv`) leva itens e observações; imprimir/PDF
   leva o resultado como está na tela. Nada é salvo no servidor.

Onde cada regra mora:

| Arquivo | O que contém |
|---|---|
| `public/index.html` | Tela única: declarações do usuário, resultado, CSV e impressão. |
| `src/server.mjs` | Servidor local (só loopback) e rotas `/api/instrumento`, `/api/reequilibrio`, `/api/carga-efetiva`, `/api/credito-presumido-2027` e `/api/health`. |
| `src/contratos.mjs` | Instrumento, BDI, tributo por fora, reequilíbrio, carga efetiva, vigência de jan–fev/2027 e notas de limite. Réplica do `motor-tributario-br` (ver `NOTICE`). |
| `src/aliquotas-2027.mjs` | Parâmetros de 2027 do Ato Conjunto nº 29/2026: CBS, IBS, redutor de compras públicas, agregadas e limite de importação/seguros/financeiro. |
| `src/credito-presumido-2027.mjs` | Percentuais e enquadramentos das Portarias nº 16 e 17/2026. |
| `exemplos/caso-sintetico.mjs` | Caso fictício para conferir a instalação (`npm run exemplo`). |
| `test/*.test.mjs` | Casos-ouro e notas de limite, um arquivo por módulo, mais o teste local de ponta a ponta. |

## Fundamento e fontes

- Lei 14.133/2021, arts. 92, 124, II, "d", 134, 135 e 136.
- Portarias nº 16/2026 (crédito presumido de TAC/MEI em 2027: CBS de
  4,48% e IBS de 0,054%) e nº 17/2026 (produtor rural em 2027, por
  grupo — percentuais no item 4), com CP = (VO × C) ÷ (1 + C) por
  tributo, crédito do adquirente. Parâmetros em
  `src/credito-presumido-2027.mjs`.
- LC 214/2025, arts. 12, § 2º, V, 347, 373 a 377 e 472.
- Resolução do Senado nº 61/2026: CBS de referência de 10,5% para 2027
  e redutor de 39,7% nas compras públicas.
- Ato Conjunto RFB/CGIBS nº 29, de 29/12/2026 (PDF oficial do CGIBS:
  https://cgibs.gov.br/upload/arquivos/202612/29230730-ato-conjunto-rfb-cgibs-29-29-12-dou.pdf):
  confirma a CBS de referência de 10,5% para 2027 (aplicável a da lei
  específica do art. 466 do Decreto nº 12.955/2026 menos 0,1 p.p.; sem
  lei específica declarada, 10,4%), o IBS de 0,05% estadual + 0,05%
  municipal e o redutor uniforme de 39,7% do art. 6º sobre CBS, IBS
  estadual e IBS municipal nas compras da administração direta,
  autarquias e fundações, inclusive importações, com as exceções do
  art. 442, § 1º, cumulativo e com arredondamento ao milésimo de p.p.
  dos valores calculados, inclusive intermediários (art. 7º): no caso
  geral, CBS 10,4% × 0,603 = 6,2712% → 6,271% e IBS 0,05% × 0,603 =
  0,03015% → 0,030% por parcela, total de 6,331%. Parâmetros em
  `src/aliquotas-2027.mjs`. Efeitos para
  fatos geradores de 2027; o Ato não altera calendário, Simples, base,
  crédito nem enquadramento — reequilíbrio segue pela carga efetiva com
  créditos, não pela alíquota nominal.
- Vigência: janeiro e fevereiro de 2027 no regime anterior; tributos
  novos de 01/03/2027 (ADIs 8.053/8.071, homologação de acordo em
  21/12/2026, *ad referendum* do Plenário do STF até 22/12/2026). Se o
  Plenário decidir diferente, o resultado de janeiro e fevereiro muda.
- Fórmula do BDI: Acórdão TCU 2622/2013.
- Origem do cálculo e fronteiras de licença: `NOTICE`. O cálculo replica
  sem alteração de regra o de `SamuelMPS/motor-tributario-br`, com os
  mesmos casos-ouro; a fonte única da regra é o motor.

## Como rodar

Requer Node ≥ 20. Sem dependências para instalar.

```bash
npm start     # http://127.0.0.1:4173, só na sua máquina
npm test      # testes e casos-ouro, sem rede
npm run exemplo
```

O servidor ouve apenas no loopback e recusa `HOST` externo. Nada é
salvo: fechar a página apaga o que foi digitado. Para guardar o
resultado, baixe o CSV ou imprima em PDF.

## Como atualizar

Para trocar alíquota ou parâmetro quando sair norma nova:

1. **Fonte primária primeiro.** Leia o ato no DOU ou no CGIBS e anote
   número, data, vigência e o que ele não altera. Notícia não vira regra.
2. **Mexa na constante do parâmetro**, não espalhe número pela tela:
   - CBS/IBS, redutor ou agregada de 2027: `ALIQUOTAS_2027_ATO29` e
     `FONTE_ATO_CONJUNTO_29_2026` em `src/aliquotas-2027.mjs`.
   - Crédito presumido: `ENQUADRAMENTOS_CREDITO_PRESUMIDO_2027` em
     `src/credito-presumido-2027.mjs`, com a fonte de cada enquadramento.
   - Vigência de jan–fev/2027: `VIGENCIA_REFORMA` em
     `src/contratos.mjs`.
   - Regra de BDI, instrumento ou carga efetiva: a fonte única é o
     `motor-tributario-br`; altere lá e ressincronize `src/contratos.mjs`
     (ver `NOTICE`), sem criar uma segunda verdade aqui.
   - Não há arquivo de dados versionado neste repositório: parâmetro mora
     em constante nomeada por ano e ato, com a fonte no cabeçalho do
     arquivo. Ano novo, constante nova no mesmo padrão — não sobrescreva
     o parâmetro do ano anterior se ele ainda vale para fato gerador
     daquele ano.
3. **Recalcule um exemplo à mão** a partir da norma, antes de confiar no
   código — por exemplo, o total de compra pública (CBS 10,4% × 0,603 =
   6,271%; IBS 0,05% × 0,603 = 0,030% por parcela; total 6,331%) e o
   crédito presumido sobre R$ 10.000 do item 4 de "O que faz". O exemplo
   conferido vira caso-ouro no teste do módulo
   (`test/aliquotas-2027.test.mjs`, `test/credito-presumido-2027.test.mjs`
   ou `test/contratos.test.mjs`).
4. **Atualize a documentação no mesmo commit:** fundamento, limites e
   exemplos deste README; se a nota de limite mudar, mude o mesmo trecho
   na tela (`public/index.html`) — `test/documento-fiscal-notas-limite.test.mjs`
   confere que README, tela e CSV declaram o mesmo limite.
5. **Rode os testes e confira a tela:**

   ```bash
   npm test          # casos-ouro, sem rede
   npm run exemplo   # caso sintético
   npm start         # http://127.0.0.1:4173 — resultado, CSV e impressão
   ```

6. **Publique:** confira o diff (`git diff`), commit e push na `main`.
   Não há deploy configurado neste repositório: publicar é o push, e
   quem usa roda local a partir do código.

## Estado

Postei como está. Mexo quando houver tempo, por hobby, sem suporte e
sem promessa de atualização. Erro com fonte pode ser aberto como issue;
correção fiscal só entra com fundamento e caso-ouro.

Autor: Samuel Marques Pinheiro da Silva, auditor fiscal de tributos.
Licença MIT no código; marca não licenciada (ver `NOTICE`).


## Nota de limite — IN RFB 2.356/2026 e paridade (2026-12-26)

- **IN RFB 2.356/2026** (DOU 16/12/2026, ed. extra 236-C, vigência 01/01/2027): retenção na fonte é antecipação compensável (art. 131) e **nunca** deve ser somada à carga tributária. Implementação de referência em `motor-tributario-br` (`src/retencao-fonte.mjs`). Jan/fev/2027 tem dois cenários declarados, sem escolha silenciosa: manter a retenção de PIS/Cofins (pacote de 4,65% com a CSLL) enquanto CBS/IBS não cobram, ou aplicar a IN literal desde 01/01/2027, só IR e CSLL. Órgãos de estados, DF e municípios: IR obrigatório e CSLL de 1% só com convênio ativo. No reequilíbrio, retenção afeta o líquido do contrato, não a carga comparada; aqui é só nota de limite, sem cálculo.
- **Paridade:** quando o `motor-tributario-br` mudar, validar paridade pelos casos-ouro.
- **ADIs 8.053/8.071 (fato conferido em 2026-12-26):** referendo interrompido por pedido de destaque do min. Flávio Dino na sessão virtual de 21–22/12/2026; vai ao Plenário presencial, sem data. A decisão do relator segue com eficácia imediata (CBS/IBS/Seletivo em 01/03/2027; jan/fev 2027 sob o regime de 31/12/2026).
