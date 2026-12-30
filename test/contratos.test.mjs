import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateBdi, tributoPorForaContratoPublico, rebalanceContract, classificarInstrumento, cargaTributariaEfetiva, compararCargaEfetiva } from '../src/contratos.mjs';

// Casos-ouro idênticos aos do motor-tributario-br (D09), fonte única da regra.
test('D09 contrato público 2027: redutor 39,7% e ISS fora da base', () => {
  const pub = tributoPorForaContratoPublico({ ano: 2027, mes: 3, contratantePublico: true, issPercent: 5 });
  assert.equal(pub.cbsPercent, 6.271);
  assert.equal(pub.ibsEstadualPercent, 0.03);
  assert.equal(pub.ibsMunicipalPercent, 0.03);
  assert.equal(pub.totalPercent, 6.331);
  const r = rebalanceContract({ ano: 2027, mes: 3, contratantePublico: true, issPercent: 5,
    bdiOriginal: {}, bdiReequilibrado: {}, itens: [{ descricao: 'Obra', quantidade: 1, custoUnitarioBase: 147169.94 }] });
  // A mao: 147.169,94 x (1 + 6,331% x 0,95) = 147.169,94 x 1,0601445 = 156.021,40.
  assert.equal(r.valorGlobalReequilibrado, 156021.40);
  const jan = tributoPorForaContratoPublico({ ano: 2027, mes: 1, contratantePublico: true, issPercent: 5 });
  assert.equal(jan.tPorFora, 0);
});

test('exceção Simples/MEI: sem redutor, declarado', () => {
  const pub = tributoPorForaContratoPublico({ ano: 2027, mes: 3, contratantePublico: true, fornecedorSimplesMei: true, issPercent: 5 });
  assert.equal(pub.cbsPercent, 10.4);
  assert.equal(pub.redutorPercent, 0);
  assert.match(pub.aviso, /exceção declarada/);
});

test('ano fora de 2027: redutor não presumido', () => {
  const pub = tributoPorForaContratoPublico({ ano: 2028, mes: 3, contratantePublico: true, issPercent: 5 });
  assert.equal(pub.tPorFora, null);
  assert.match(pub.aviso, /estimativa declarada/);
});

test('BDI: tributo por dentro inválido é erro', () => {
  assert.throws(() => calculateBdi({ t: 1 }), /menor que 1/);
  assert.throws(() => calculateBdi({ t: -0.01 }), /não pode ser negativa/);
});

test('centavos inteiros nos itens', () => {
  const r = rebalanceContract({ bdiOriginal: { t: 0.0865 }, bdiReequilibrado: { t: 0.05, tPorFora: 0.105 },
    itens: [{ descricao: 'Serviço', quantidade: 3, custoUnitarioBase: 33333.33 }] });
  for (const i of r.itens) assert.ok(Number.isInteger(Math.round(i.totalReequilibrado * 100)));
  assert.ok(Number.isInteger(Math.round(r.valorGlobalReequilibrado * 100)));
});

test('instrumento: tributo é reequilíbrio, mão de obra é repactuação, índice é reajuste', () => {
  assert.equal(classificarInstrumento({ alteracaoTributaria: true }).instrumento, 'reequilibrio');
  assert.equal(classificarInstrumento({ causa: 'dissidio', servicoContinuoDedicacaoExclusiva: true }).instrumento, 'repactuacao');
  assert.equal(classificarInstrumento({ causa: 'indice', indicePrevistoNoContrato: true }).instrumento, 'reajuste');
});

test('instrumento: sem declaração, nada é presumido', () => {
  assert.equal(classificarInstrumento({ causa: 'dissidio' }).instrumento, 'inconclusivo');
  assert.equal(classificarInstrumento({ causa: 'indice' }).instrumento, 'inconclusivo');
  assert.equal(classificarInstrumento({}).instrumento, 'inconclusivo');
});

test('carga efetiva: débito menos crédito sobre a base', () => {
  const c = cargaTributariaEfetiva({ debitos: 10400, creditosAproveitaveis: 4000, baseEconomica: 100000 });
  assert.equal(c.tributoLiquido, 6400);
  assert.equal(c.cargaEfetivaPercent, 6.4);
});

test('carga efetiva: crédito não declarado para a conta', () => {
  assert.throws(() => cargaTributariaEfetiva({ debitos: 10400, baseEconomica: 100000 }), /Crédito não é presumido/);
  assert.equal(cargaTributariaEfetiva({ debitos: 10400, creditosAproveitaveis: 0, baseEconomica: 100000 }).cargaEfetivaPercent, 10.4);
});

test('comparação de carga: sinal decide pedido ou revisão de ofício', () => {
  const sobe = compararCargaEfetiva({ antes: { debitos: 3650, creditosAproveitaveis: 0, baseEconomica: 100000 },
    depois: { debitos: 6331, creditosAproveitaveis: 0, baseEconomica: 100000 } }); // debito gov. geral: 6,331% de 100 mil
  assert.equal(sobe.sentido, 'aumento');
  assert.match(sobe.observacao, /pedido de reequilíbrio/);
  const desce = compararCargaEfetiva({ antes: { debitos: 9250, creditosAproveitaveis: 0, baseEconomica: 100000 },
    depois: { debitos: 6331, creditosAproveitaveis: 4000, baseEconomica: 100000 } });
  assert.equal(desce.sentido, 'reducao');
  assert.match(desce.observacao, /revisão de ofício/);
});
