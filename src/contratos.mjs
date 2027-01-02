// Reequilíbrio contratual na Reforma Tributária.
// O cálculo de BDI, tributo por fora e reequilíbrio replica, sem alteração de
// regra, as funções calculateBdi, tributoPorForaContratoPublico e
// rebalanceContract de SamuelMPS/motor-tributario-br (MIT, mesmo autor),
// com os mesmos casos-ouro D09. Fonte única da regra: o motor. Se o motor
// mudar, este arquivo deve ser ressincronizado e os casos-ouro, refeitos.
// Parâmetros de 2027 parametrizados em aliquotas-2027.mjs conforme o Ato
// Conjunto RFB/CGIBS nº 29, de 29/12/2026 (fonte primária citada lá), que
// CONFIRMA a CBS de referência de 10,5% (aplicável 10,4% sem lei específica
// declarada) e o redutor uniforme de 39,7% sobre CBS e IBS (art. 6º), com
// arredondamento ao milésimo (art. 7º): caso geral de compra pública de
// 6,331% (CBS 6,271% + IBS 0,030% + 0,030%). Fórmula do BDI (Acórdão TCU
// 2622/2013) intocada.
import { FONTE_ATO_CONJUNTO_29_2026,
  redutorComprasPublicas2027 } from './aliquotas-2027.mjs';
export { ALIQUOTAS_2027_ATO29, FONTE_ATO_CONJUNTO_29_2026 } from './aliquotas-2027.mjs';

export function toNum(v, fallback = 0) {
  if (v === null || v === undefined || v === '') return fallback;
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : fallback;
}

export function maxZero(n) {
  return Math.max(0, toNum(n, 0));
}

export function clamp(n, min, max) {
  return Math.min(max, Math.max(min, toNum(n, min)));
}

export function roundMoney(n) {
  const num = toNum(n, 0);
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function fmtMoney(n) {
  return roundMoney(n).toFixed(2);
}

export function formatBrl(n) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(roundMoney(n));
}

export function safeDivide(a, b) {
  const denom = toNum(b, 0);
  if (denom === 0) return 0;
  return toNum(a, 0) / denom;
}

// Centavos inteiros: toda soma monetaria final passa por aqui (sem float32/float solto).
export function toCents(n) { return Math.round(toNum(n, 0) * 100); }
export function fromCents(c) { return Math.round(c) / 100; }
export function sumMoney(...vals) { return fromCents(vals.reduce((a, v) => a + toCents(v), 0)); }

// D01: chave de vigencia do adiamento. Decisao monocratica (Toffoli, 21/12/2026,
// ADIs 8.053/8.071), ad referendum do Plenario (destaque de Dino; sem referendo
// ate 22/12/2026): jan-fev/2027 mantem o regime de 31/12/2026; CBS, novas
// aliquotas do IBS e Imposto Seletivo so de 01/03/2027. Para desligar (se o
// Plenario derrubar), basta aplicarAdiamentoStf2027=false ou a chave no JSON.
export const VIGENCIA_REFORMA = {
  inicioNovosTributos: '2027-03-01',
  adiamentoStf2027: true,
  fonte: 'STF, ADIs 8.053/8.071, homologacao de acordo em 21/12/2026 (ad referendum, sem referendo ate 22/12/2026)'
};
export function mesValido(mes) {
  const m = Math.round(toNum(mes, 0));
  return m >= 1 && m <= 12 ? m : null;
}
export function isJanFev2027(ano, mes, input = {}, rtcTables = null) {
  const chave = input.aplicarAdiamentoStf2027 ?? rtcTables?.vigencia?.adiamentoStf2027 ?? VIGENCIA_REFORMA.adiamentoStf2027;
  return chave !== false && Number(ano) === 2027 && [1, 2].includes(mesValido(mes));
}
export const AVISO_JAN_FEV_2027 =
  'Janeiro e fevereiro de 2027: mantido o regime vigente em 31/12/2026 (PIS/Cofins, IPI, IOF-Seguros, ICMS e ISS); incidência e cobrança de CBS, novas alíquotas do IBS e Imposto Seletivo só a partir de 01/03/2027, pela homologação de acordo nas ADIs 8.053/8.071 (21/12/2026), ainda sem referendo do Plenário do STF, conforme comunicado conjunto CGIBS/Receita Federal publicado em 23/12/2026 e atualizado em 31/12/2026 no portal da Fazenda. Até 28/02/2027 o destaque de CBS/IBS nos documentos fiscais é em teste, já com as alíquotas reais de 2027, sem incidência nem recolhimento, e o cronograma de obrigatoriedade dos documentos (01/01, 15/02 e 01/03/2027) está mantido. Se o Plenário decidir diferente, este resultado muda.';

// Limite documental (Atos Conjuntos RFB/CGIBS nº 12, 15 e 27/2026 e Atos
// Técnicos Conjuntos nº 15, 16 e 17/2026): reequilíbrio de carga não é
// emissão, validação de leiaute, split payment nem vencimento.
export const NOTA_LIMITE_DOCUMENTO_FISCAL_ATOS_12_15_27 =
  'Documento fiscal e recolhimento não são modelados aqui: não emite documento, não valida XML/leiaute e não usa a NT SE/CGNFS-e nº 008 v1.03 da NFS-e (Ato Técnico Conjunto nº 15/2026), a NT 2025.002-RTC v1.61 da NF-e modelo 55/NFC-e modelo 65 (Ato Técnico Conjunto nº 16/2026) nem os manuais/OpenAPI do split payment (Ato Técnico Conjunto nº 17/2026: Guia Introdutório 1.0.0, Manual de Integração e Documento OpenAPI 1.2.0, Manual de Operações, de Segurança e de Tempos 1.1.0). Também não cobre emissão, eventos ou cancelamento dos 18 documentos fiscais eletrônicos do Ato Conjunto RFB/CGIBS nº 12/2026 (208 artigos, da NF-e modelo 55 à NF-e ABI modelo 77, com DeRE). Pelo Ato Conjunto RFB/CGIBS nº 27/2026, que altera o Ato nº 4/2026, a obrigatoriedade de DF-e começa em 01/03/2027 nos fornecimentos de bens imateriais fora da lista da LC 116/2003 e sem incidência de ICMS, na cobrança de taxas e receitas pelo condomínio edilício, nas locações de bens móveis e nas locações, cessões onerosas e arrendamentos de bens imóveis (ressalvados os fornecimentos da alínea "d" do inciso III do art. 1º do Ato nº 4/2026 (serviços também sujeitos ao ISS, da lista da LC 116/2003, fora das alíneas "a" a "c", com data própria)) e para o Simples Nacional não optante pelo regime regular. O recolhimento transitório de janeiro a outubro de 2027 do Ato Conjunto RFB/CGIBS nº 15/2026 (saldo estimado e saldo a recolher, com prazos próprios) não é calculado: resultado de janeiro/fevereiro de 2027 é de carga/regime, não de vencimento nem de documento.';

// =========================================================================
// Motor de Reequilíbrio de Contratos (Lei 14.133/2021 & Acórdão TCU 2622/2013)
// =========================================================================
export function calculateBdi(c = {}) {
  const t = toNum(c.t, 0);
  const tPorFora = toNum(c.tPorFora, 0);
  if (t < 0) throw new Error('A soma dos tributos (T) no BDI não pode ser negativa.');
  if (t >= 1) throw new Error('A soma dos tributos (T) deve ser estritamente menor que 1 (100%).');
  if (tPorFora < 0) throw new Error('Os tributos por fora (CBS/IBS) no BDI não podem ser negativos.');

  const num1 = 1 + maxZero(c.ac) + maxZero(c.s) + maxZero(c.r) + maxZero(c.g);
  const num2 = 1 + maxZero(c.df);
  const num3 = 1 + maxZero(c.l);
  const fatorSemPorFora = (num1 * num2 * num3) / (1 - t);
  return fatorSemPorFora * (1 + tPorFora) - 1;
}

// D09: tributo por fora em contrato público de 2027 (a partir de março):
// CBS padrão 10,4% (referência 10,5% − 0,1 p.p.; Ato Conjunto RFB/CGIBS
// nº 29/2026, que confirma a Resolução do Senado nº 61/2026) com redutor
// uniforme de 39,7% do art. 6º do Ato sobre CBS, IBS estadual e IBS
// municipal (administração direta, autarquias e fundações, inclusive
// importações; exceções do art. 442, § 1º; cumulativo), com arredondamento
// ao milésimo de p.p. (art. 7º): CBS 10,4% × 0,603 = 6,2712% → 6,271% e
// IBS 0,05% × 0,603 = 0,03015% → 0,030% por parcela; total 6,331%, sobre
// a base SEM o ISS (LC 214/2025,
// art. 12, § 2º, V). Exceções do art. 472, parágrafo único (Simples/MEI,
// compra presencial com dispensa): sem redutor. Premissa declarada:
// contratantePublico=true significa administração direta, autarquia ou
// fundação, salvo contratanteTipo declarado em contrário. O Ato não altera
// calendário, Simples, base, crédito nem enquadramento; reequilíbrio segue
// pela carga efetiva com créditos, não pela alíquota nominal.
export function tributoPorForaContratoPublico({ ano = 2027, mes = null, contratantePublico = false, fornecedorSimplesMei = false, compraPresencialDispensa = false, issPercent = 0,
  contratanteTipo = null, importacao = false, excecaoArt442Par1 = false, leiEspecificaCbsPercent = null, outraReducaoPercent = 0 } = {}) {
  const a = Math.round(toNum(ano, 2027));
  if (!contratantePublico) return null;
  if (isJanFev2027(a, mes)) return { tPorFora: 0, cbsPercent: 0, ibsPercent: 0, ibsEstadualPercent: 0, ibsMunicipalPercent: 0, totalPercent: 0, redutorPercent: 0, aviso: AVISO_JAN_FEV_2027, fonte: FONTE_ATO_CONJUNTO_29_2026 };
  if (a !== 2027) return { tPorFora: null, aviso: `Redutor de compras públicas fixado só para 2027 (Resolução do Senado nº 61/2026; Ato Conjunto RFB/CGIBS nº 29/2026); para ${a} o percentual por fora informado é estimativa declarada.` };
  const excecao472 = fornecedorSimplesMei || compraPresencialDispensa;
  const red = redutorComprasPublicas2027({ leiEspecificaPercent: leiEspecificaCbsPercent, contratanteTipo,
    importacao, excecaoArt442Par1: excecaoArt442Par1 || excecao472, outraReducaoPercent });
  const cbsPercent = red.cbsFinalPercent;
  const ibsPercent = red.ibsFinalPercent;
  const iss = clamp(issPercent, 0, 100);
  const tPorFora = ((cbsPercent + ibsPercent) / 100) * (1 - iss / 100);
  const semRedutor = red.redutorPercent === 0;
  return { tPorFora, cbsPercent, cbsBasePercent: red.cbsBasePercent, ibsPercent,
    ibsEstadualPercent: red.ibsEstadualFinalPercent, ibsMunicipalPercent: red.ibsMunicipalFinalPercent,
    totalPercent: red.totalFinalPercent,
    redutorPercent: red.redutorPercent, outraReducaoPercent: red.outraReducaoPercent, issPercent: iss,
    premissa: red.premissa, fonte: FONTE_ATO_CONJUNTO_29_2026,
    aviso: excecao472
      ? `Contrato público de 2027 sem o redutor de 39,7% por exceção declarada (fornecedor do Simples/MEI ou compra presencial com dispensa, art. 472, parágrafo único, da LC 214/2025); CBS de ${cbsPercent}% + IBS de ${ibsPercent}% (${red.ibsEstadualFinalPercent}% estadual + ${red.ibsMunicipalFinalPercent}% municipal), fora da base do ISS. Fonte das alíquotas: Ato Conjunto RFB/CGIBS nº 29/2026.`
      : semRedutor
        ? `Contrato público de 2027 sem o redutor de 39,7%: ${red.premissa} CBS de ${cbsPercent}% + IBS de ${ibsPercent}% (${red.ibsEstadualFinalPercent}% estadual + ${red.ibsMunicipalFinalPercent}% municipal), fora da base do ISS. Fonte das alíquotas: Ato Conjunto RFB/CGIBS nº 29/2026. Reequilíbrio exige prova da carga efetiva, incluindo créditos (arts. 373 a 377).`
        : `Contrato público de 2027: CBS de ${red.cbsBasePercent}% com redutor de 39,7% (Ato Conjunto RFB/CGIBS nº 29/2026, art. 6º; Resolução do Senado nº 61/2026) = ${cbsPercent}%, mais IBS com o mesmo redutor de ${ibsPercent}% (${red.ibsEstadualFinalPercent}% estadual + ${red.ibsMunicipalFinalPercent}% municipal), total de ${red.totalFinalPercent}%, sobre a base sem o ISS de ${iss}% (LC 214/2025, art. 12, § 2º, V). ${red.premissa} Reequilíbrio exige prova da carga efetiva, incluindo créditos (arts. 373 a 377).` };
}

export function rebalanceContract(input = {}) {
  const observacoesLegais = [];
  const bdiReeqInput = { ...(input.bdiReequilibrado || {}) };
  const pub = tributoPorForaContratoPublico({
    ano: input.ano ?? 2027, mes: input.mes, contratantePublico: input.contratantePublico === true,
    fornecedorSimplesMei: input.fornecedorSimplesMei === true,
    compraPresencialDispensa: input.compraPresencialDispensa === true,
    issPercent: input.issPercent ?? 0,
    contratanteTipo: input.contratanteTipo ?? null, importacao: input.importacao === true,
    excecaoArt442Par1: input.excecaoArt442Par1 === true,
    leiEspecificaCbsPercent: input.leiEspecificaCbsPercent ?? null,
    outraReducaoPercent: input.outraReducaoPercent ?? 0
  });
  if (pub) {
    observacoesLegais.push(pub.aviso);
    if (Math.round(toNum(input.ano ?? 2027, 2027)) === 2027) observacoesLegais.push(NOTA_LIMITE_DOCUMENTO_FISCAL_ATOS_12_15_27);
    if (pub.tPorFora != null) bdiReeqInput.tPorFora = pub.tPorFora;
  } else if (toNum(bdiReeqInput.tPorFora, 0) > 0) {
    observacoesLegais.push('Tributo por fora informado por você, sem enquadramento de contrato público declarado; confira se há redutor de compras públicas aplicável (2027: 39,7% sobre CBS, IBS estadual e IBS municipal). Reequilíbrio exige prova da carga efetiva, incluindo créditos (LC 214/2025, arts. 373 a 377).');
  }
  const bdiOrigDec = calculateBdi(input.bdiOriginal || {});
  const bdiReeqDec = calculateBdi(bdiReeqInput);

  const bdiOrigPct = roundMoney(bdiOrigDec * 100);
  const bdiReeqPct = roundMoney(bdiReeqDec * 100);
  const variacaoBdiPp = roundMoney(bdiReeqPct - bdiOrigPct);

  const fatorOrig = 1 + bdiOrigDec;
  const fatorReeq = 1 + bdiReeqDec;
  const variacaoIndicePercent = toNum(input.variacaoIndicePercent, 0);
  const fatorIndice = 1 + variacaoIndicePercent / 100;

  // QA R3-D10: dinheiro em centavos inteiros do custo ao total (sem float32).
  const itens = (input.itens || []).map((item, idx) => {
    if (toNum(item.quantidade, 0) < 0 || toNum(item.custoUnitarioBase, 0) < 0) throw new Error('Quantidade e custo do item não podem ser negativos.');
    const qtd = maxZero(item.quantidade);
    const custoBase = maxZero(item.custoUnitarioBase);
    const custoCents = toCents(custoBase);
    const pOrigC = Math.round(custoCents * fatorOrig);
    const pReeqC = Math.round(custoCents * fatorReeq);
    const pIndiceC = Math.round(pReeqC * fatorIndice);
    const pOrig = fromCents(pOrigC);
    const pReeq = fromCents(pReeqC);
    const pIndice = fromCents(pIndiceC);
    const tOrig = fromCents(Math.round(pOrigC * qtd));
    const tReeq = fromCents(Math.round(pReeqC * qtd));
    const tIndice = fromCents(Math.round(pIndiceC * qtd));
    return {
      id: item.id || String(idx + 1),
      descricao: item.descricao || `Item ${idx + 1}`,
      unidade: item.unidade || 'UN',
      quantidade: qtd,
      custoUnitarioBase: roundMoney(custoBase),
      precoUnitarioOriginal: pOrig,
      precoUnitarioReequilibrado: pReeq,
      precoUnitarioComIndice: pIndice,
      totalOriginal: tOrig,
      totalReequilibrado: tReeq,
      totalComIndice: tIndice,
      diferencaItemTributaria: fromCents(toCents(tReeq) - toCents(tOrig))
    };
  });

  const valorGlobalOriginal = fromCents(itens.reduce((acc, i) => acc + toCents(i.totalOriginal), 0));
  const valorGlobalReequilibrado = fromCents(itens.reduce((acc, i) => acc + toCents(i.totalReequilibrado), 0));
  const valorGlobalComIndice = fromCents(itens.reduce((acc, i) => acc + toCents(i.totalComIndice), 0));
  const impactoGlobalTributario = fromCents(toCents(valorGlobalReequilibrado) - toCents(valorGlobalOriginal));
  const impactoGlobalPercentual = roundMoney(safeDivide(impactoGlobalTributario * 100, valorGlobalOriginal));

  const bdiOrig = input.bdiOriginal || {};
  const bdiReeq = bdiReeqInput;
  const memoriaCalculo = [
    {
      label: 'BDI Original (Acórdão TCU 2622/2013)',
      formula: `((1 + ${(toNum(bdiOrig.ac) * 100).toFixed(2)}% + ${(toNum(bdiOrig.s) * 100).toFixed(2)}% + ${(toNum(bdiOrig.r) * 100).toFixed(2)}% + ${(toNum(bdiOrig.g) * 100).toFixed(2)}%) × (1 + ${(toNum(bdiOrig.df) * 100).toFixed(2)}%) × (1 + ${(toNum(bdiOrig.l) * 100).toFixed(2)}%)) ÷ (1 − ${(toNum(bdiOrig.t) * 100).toFixed(2)}%) − 1`,
      valor: bdiOrigPct,
      isPercent: true
    },
    {
      label: 'BDI Reequilibrado (com tributos por fora)',
      formula: `((... ÷ (1 − ${(toNum(bdiReeq.t) * 100).toFixed(2)}%)) × (1 + ${(toNum(bdiReeq.tPorFora) * 100).toFixed(2)}%) − 1)`,
      valor: bdiReeqPct,
      isPercent: true
    },
    {
      label: 'Valor global original',
      formula: `Custo base × (1 + ${bdiOrigPct.toFixed(2)}%)`,
      valor: valorGlobalOriginal
    },
    {
      label: 'Valor global reequilibrado',
      formula: `Custo base × (1 + ${bdiReeqPct.toFixed(2)}%)`,
      valor: valorGlobalReequilibrado
    },
    {
      label: `Valor global com ${input.indiceReajuste || 'IPCA'} (${roundMoney(variacaoIndicePercent).toFixed(2)}%)`,
      formula: `${formatBrl(valorGlobalReequilibrado)} × (1 + ${roundMoney(variacaoIndicePercent).toFixed(2)}%)`,
      valor: valorGlobalComIndice
    }
  ];

  return {
    bdiOriginalPercent: bdiOrigPct,
    bdiReequilibradoPercent: bdiReeqPct,
    variacaoBdiPontosPercentuais: variacaoBdiPp,
    fatorMultiplicadorTributario: safeDivide(fatorReeq, fatorOrig),
    valorGlobalOriginal,
    valorGlobalReequilibrado,
    impactoGlobalTributario,
    impactoGlobalPercentual,
    indiceReajuste: input.indiceReajuste || 'IPCA',
    variacaoIndicePercent: roundMoney(variacaoIndicePercent),
    valorGlobalComIndice,
    diferencaTotalComIndice: fromCents(toCents(valorGlobalComIndice) - toCents(valorGlobalOriginal)),
    tributoPorForaPublico: pub, observacoesLegais,
    itens,
    memoriaCalculo
  };
}

// =========================================================================
// Instrumento contratual: repactuação, reajuste e reequilíbrio não se misturam
// =========================================================================
// Lei 14.133/2021: repactuação (art. 135) é para serviço contínuo com
// dedicação exclusiva de mão de obra, por variação de custo de mão de obra;
// reajuste em sentido estrito (art. 136) aplica índice previsto no contrato;
// reequilíbrio/revisão (arts. 124, II, "d", e 134) restabelece a equação
// diante de fato superveniente, como a alteração tributária. Na Reforma, o
// regime especial é o da LC 214/2025, arts. 373 a 376 (art. 377, remissão).
export function classificarInstrumento({ causa = '', servicoContinuoDedicacaoExclusiva = null, indicePrevistoNoContrato = null, alteracaoTributaria = null } = {}) {
  const c = String(causa).toLowerCase();
  if (alteracaoTributaria === true || c.includes('tribut')) {
    return { instrumento: 'reequilibrio', rotulo: 'Reequilíbrio econômico-financeiro',
      fundamento: 'LC 214/2025, arts. 373 a 376; Lei 14.133/2021, arts. 124, II, "d", e 134',
      observacao: 'Exige prova da variação da carga tributária efetiva, com créditos aproveitáveis, não da alíquota nominal. Pedido da contratada ou revisão de ofício conforme o sinal da variação; decisão no prazo do art. 376.' };
  }
  if (c.includes('mao') || c.includes('mão') || c.includes('salari') || c.includes('dissidio') || c.includes('dissídio')) {
    if (servicoContinuoDedicacaoExclusiva !== true) {
      return { instrumento: 'inconclusivo', rotulo: 'Repactuação não confirmada',
        fundamento: 'Lei 14.133/2021, art. 135',
        observacao: 'Repactuação exige serviço contínuo com dedicação exclusiva de mão de obra declarado. Sem essa declaração, não se presume o instrumento.' };
    }
    return { instrumento: 'repactuacao', rotulo: 'Repactuação',
      fundamento: 'Lei 14.133/2021, art. 135',
      observacao: 'Variação de custo de mão de obra em serviço contínuo com dedicação exclusiva. Não se mistura com o efeito tributário: calcule em rubrica própria.' };
  }
  if (c.includes('indice') || c.includes('índice') || c.includes('infla')) {
    if (indicePrevistoNoContrato !== true) {
      return { instrumento: 'inconclusivo', rotulo: 'Reajuste não confirmado',
        fundamento: 'Lei 14.133/2021, art. 136',
        observacao: 'Reajuste em sentido estrito exige índice previsto no contrato declarado. Sem essa declaração, não se presume o instrumento.' };
    }
    return { instrumento: 'reajuste', rotulo: 'Reajuste em sentido estrito',
      fundamento: 'Lei 14.133/2021, art. 136',
      observacao: 'Aplicação do índice contratual sobre o preço. Efeito inflacionário não é efeito tributário: colunas separadas.' };
  }
  return { instrumento: 'inconclusivo', rotulo: 'Instrumento não classificado',
    fundamento: 'Lei 14.133/2021, arts. 124, 134, 135 e 136; LC 214/2025, arts. 373 a 376',
    observacao: 'Declare a causa da variação: alteração tributária, custo de mão de obra ou índice contratual. Sem causa declarada, nenhum instrumento é presumido.' };
}

// =========================================================================
// Carga tributária efetiva: débito menos crédito aproveitável, sobre a base
// =========================================================================
// LC 214/2025, art. 374: a apuração considera não cumulatividade, créditos
// nas aquisições e custos, base de cálculo e possibilidade de repasse.
// Crédito nunca é presumido: sem declaração explícita, a função para.
export function cargaTributariaEfetiva({ debitos = null, creditosAproveitaveis = null, baseEconomica = null } = {}) {
  if (debitos == null || creditosAproveitaveis == null || baseEconomica == null) {
    throw new Error('Informe débitos, créditos aproveitáveis e base econômica. Crédito não é presumido: se não há crédito, declare zero.');
  }
  const base = toNum(baseEconomica, 0);
  if (!(base > 0)) throw new Error('A base econômica deve ser maior que zero.');
  const deb = maxZero(debitos), cred = maxZero(creditosAproveitaveis);
  const liquido = fromCents(toCents(deb) - toCents(cred));
  return { debitos: roundMoney(deb), creditosAproveitaveis: roundMoney(cred), baseEconomica: roundMoney(base),
    tributoLiquido: liquido, cargaEfetivaPercent: roundMoney((liquido / base) * 100),
    memoriaCalculo: [{ label: 'Carga tributária efetiva',
      formula: `(${formatBrl(deb)} − ${formatBrl(cred)}) ÷ ${formatBrl(base)}`,
      valor: roundMoney((liquido / base) * 100), isPercent: true }] };
}

export function compararCargaEfetiva({ antes = null, depois = null } = {}) {
  if (!antes || !depois) throw new Error('Informe o cenário antes e o cenário depois, cada um com débitos, créditos aproveitáveis e base econômica.');
  const a = cargaTributariaEfetiva(antes), d = cargaTributariaEfetiva(depois);
  const variacaoPp = roundMoney(d.cargaEfetivaPercent - a.cargaEfetivaPercent);
  return { antes: a, depois: d, variacaoPontosPercentuais: variacaoPp,
    variacaoTributoLiquido: fromCents(toCents(d.tributoLiquido) - toCents(a.tributoLiquido)),
    sentido: variacaoPp > 0 ? 'aumento' : variacaoPp < 0 ? 'reducao' : 'sem_variacao',
    observacao: variacaoPp > 0
      ? 'Carga efetiva maior: cabe pedido de reequilíbrio da contratada, com prova dos créditos (LC 214/2025, arts. 374 e 376).'
      : variacaoPp < 0
        ? 'Carga efetiva menor: cabe revisão de ofício pela Administração, assegurada manifestação da contratada (LC 214/2025, art. 375).'
        : 'Sem variação de carga efetiva nos valores declarados: nenhum reequilíbrio tributário decorre desta conta.' };
}
