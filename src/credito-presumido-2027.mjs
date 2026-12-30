// Crédito presumido de CBS/IBS de 2027 para o adquirente, conforme os
// percentuais das Portarias nº 16/2026 (TAC/MEI) e nº 17/2026 (produtor
// rural). Enquadramento nunca é presumido: sem declaração expressa de quem
// usa, nada é calculado e nenhum crédito é lançado na carga efetiva.
// Fórmula, por tributo: CP = (VO × C) ÷ (1 + C), com VO = valor da
// operação e C = percentual do tributo em decimal.

export const ENQUADRAMENTOS_CREDITO_PRESUMIDO_2027 = {
  tac_mei: {
    rotulo: 'Transportador autônomo de carga (TAC) / MEI',
    cbsPercent: 4.48, ibsPercent: 0.054,
    fonte: 'Portaria nº 16/2026 (TAC/MEI): CBS de 4,48% e IBS de 0,054% em 2027.'
  },
  rural_grupo_1: {
    rotulo: 'Produtor rural — grupo 1',
    cbsPercent: 2.32, ibsPercent: 0.022,
    fonte: 'Portaria nº 17/2026 (produtor rural, grupo 1): CBS de 2,32% e IBS de 0,022% em 2027.'
  },
  rural_grupo_2: {
    rotulo: 'Produtor rural — grupo 2',
    cbsPercent: 2.59, ibsPercent: 0.025,
    fonte: 'Portaria nº 17/2026 (produtor rural, grupo 2): CBS de 2,59% e IBS de 0,025% em 2027.'
  },
  rural_grupo_3: {
    rotulo: 'Produtor rural — grupo 3',
    cbsPercent: 4.36, ibsPercent: 0.040,
    fonte: 'Portaria nº 17/2026 (produtor rural, grupo 3): CBS de 4,36% e IBS de 0,040% em 2027.'
  },
  rural_grupo_4: {
    rotulo: 'Produtor rural — grupo 4',
    cbsPercent: 4.08, ibsPercent: 0.038,
    fonte: 'Portaria nº 17/2026 (produtor rural, grupo 4): CBS de 4,08% e IBS de 0,038% em 2027.'
  },
  rural_integrado: {
    rotulo: 'Produtor rural integrado',
    cbsPercent: 1.58, ibsPercent: 0.015,
    fonte: 'Portaria nº 17/2026 (produtor rural integrado): CBS de 1,58% e IBS de 0,015% em 2027.'
  },
  rural_geral: {
    rotulo: 'Produtor rural — regra geral',
    cbsPercent: 3.12, ibsPercent: 0.029,
    fonte: 'Portaria nº 17/2026 (produtor rural, regra geral): CBS de 3,12% e IBS de 0,029% em 2027.'
  }
};

const FORMULA = 'CP = (VO × C) ÷ (1 + C), por tributo (VO = valor da operação; C = percentual em decimal)';

function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}
function cents(n) { return Math.round(n * 100); }
function money(n) { return cents(n) / 100; }
function brl(n) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(money(n));
}
function pctBr(n) {
  return `${Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}%`;
}

function naoCalculado({ motivo, ano, valorOperacao, enquadramentoDeclarado, observacao }) {
  return {
    calculado: false,
    motivo,
    ano,
    valorOperacao,
    enquadramentoDeclarado,
    rotulo: enquadramentoDeclarado
      ? (ENQUADRAMENTOS_CREDITO_PRESUMIDO_2027[enquadramentoDeclarado]?.rotulo ?? null)
      : null,
    percentuais: { cbsPercent: null, ibsPercent: null },
    creditoPresumidoCbs: null,
    creditoPresumidoIbs: null,
    creditoPresumidoTotal: null,
    creditoPresumido: null,
    credito: null,
    formula: FORMULA,
    fonte: null,
    memoriaCalculo: [],
    observacoes: [observacao,
      'Nenhum valor foi lançado nos créditos da carga efetiva: crédito presumido só entra se declarado e comprovado.']
  };
}

export function calcularCreditoPresumido2027({ valorOperacao = null, enquadramentoDeclarado = null, ano = 2027 } = {}) {
  const anoNum = num(ano) === null ? 2027 : Math.round(num(ano));
  const vo = num(valorOperacao);
  const enquadramento = enquadramentoDeclarado === null || enquadramentoDeclarado === undefined
    ? '' : String(enquadramentoDeclarado).trim().toLowerCase();

  if (!enquadramento || enquadramento === 'nao_declarado' || enquadramento === 'não_declarado') {
    return naoCalculado({
      motivo: 'nao_declarado', ano: anoNum,
      valorOperacao: vo === null ? null : money(vo),
      enquadramentoDeclarado: null,
      observacao: 'Enquadramento não declarado: crédito presumido não calculado. Declare TAC/MEI ou o grupo do produtor rural para calcular.'
    });
  }

  const regra = ENQUADRAMENTOS_CREDITO_PRESUMIDO_2027[enquadramento];
  if (!regra) {
    throw new Error(`Enquadramento de crédito presumido não reconhecido: ${enquadramentoDeclarado}. Valores aceitos: ${Object.keys(ENQUADRAMENTOS_CREDITO_PRESUMIDO_2027).join(', ')} (ou vazio para não declarado).`);
  }

  if (anoNum !== 2027) {
    return naoCalculado({
      motivo: 'ano_fora_de_2027', ano: anoNum,
      valorOperacao: vo === null ? null : money(vo),
      enquadramentoDeclarado: enquadramento,
      observacao: `Percentuais das Portarias nº 16/2026 e nº 17/2026 parametrizados só para 2027; para ${anoNum} o crédito presumido não é calculado aqui.`
    });
  }

  if (vo === null || vo < 0) {
    throw new Error('Informe o valor da operação (maior ou igual a zero) para calcular o crédito presumido declarado.');
  }

  const cCbs = regra.cbsPercent / 100;
  const cIbs = regra.ibsPercent / 100;
  const creditoCbs = money((vo * cCbs) / (1 + cCbs));
  const creditoIbs = money((vo * cIbs) / (1 + cIbs));
  const total = (cents(creditoCbs) + cents(creditoIbs)) / 100;

  return {
    calculado: true,
    motivo: null,
    ano: anoNum,
    valorOperacao: money(vo),
    enquadramentoDeclarado: enquadramento,
    rotulo: regra.rotulo,
    percentuais: { cbsPercent: regra.cbsPercent, ibsPercent: regra.ibsPercent },
    creditoPresumidoCbs: creditoCbs,
    creditoPresumidoIbs: creditoIbs,
    creditoPresumidoTotal: total,
    creditoPresumido: total,
    credito: total,
    formula: FORMULA,
    fonte: regra.fonte,
    memoriaCalculo: [
      { label: `Crédito presumido de CBS (${pctBr(regra.cbsPercent)})`,
        formula: `(${brl(vo)} × ${cCbs}) ÷ (1 + ${cCbs})`, valor: creditoCbs },
      { label: `Crédito presumido de IBS (${pctBr(regra.ibsPercent)})`,
        formula: `(${brl(vo)} × ${cIbs}) ÷ (1 + ${cIbs})`, valor: creditoIbs },
      { label: 'Crédito presumido total do adquirente',
        formula: `${brl(creditoCbs)} + ${brl(creditoIbs)}`, valor: total }
    ],
    observacoes: [
      'Crédito presumido do adquirente, calculado sobre o valor da operação declarado.',
      'Só entra na carga tributária efetiva se o enquadramento estiver declarado e comprovado no caso concreto; confira e lance manualmente nos créditos aproveitáveis — esta conta não preenche a carga efetiva automaticamente.',
      'Percentuais parametrizados só para 2027 (Portarias nº 16/2026 e nº 17/2026).'
    ]
  };
}
