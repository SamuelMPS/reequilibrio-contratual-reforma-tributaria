import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { calcularCreditoPresumido2027 } from '../src/credito-presumido-2027.mjs';
import { createAppServer } from '../src/server.mjs';

// Casos conferidos à mão: CP = (VO × C) ÷ (1 + C), por tributo.
// TAC/MEI: CBS (10.000 × 0,0448) ÷ 1,0448 = 428,79; IBS (10.000 × 0,00054) ÷ 1,00054 = 5,40.
// Rural grupo 3: CBS (10.000 × 0,0436) ÷ 1,0436 = 417,78; IBS (10.000 × 0,00040) ÷ 1,00040 = 4,00.
test('exemplo TAC/MEI de R$ 10.000 (Portaria 16/2026)', () => {
  const r = calcularCreditoPresumido2027({ valorOperacao: 10000, enquadramentoDeclarado: 'tac_mei', ano: 2027 });
  assert.equal(r.calculado, true);
  assert.deepEqual(r.percentuais, { cbsPercent: 4.48, ibsPercent: 0.054 });
  assert.equal(r.creditoPresumidoCbs, 428.79);
  assert.equal(r.creditoPresumidoIbs, 5.40);
  assert.equal(r.creditoPresumidoTotal, 434.19);
  assert.match(r.fonte, /Portaria nº 16\/2026/);
  assert.equal(r.memoriaCalculo.length, 3);
});

test('exemplo produtor rural grupo 3 de R$ 10.000 (Portaria 17/2026)', () => {
  const r = calcularCreditoPresumido2027({ valorOperacao: 10000, enquadramentoDeclarado: 'rural_grupo_3', ano: 2027 });
  assert.equal(r.calculado, true);
  assert.deepEqual(r.percentuais, { cbsPercent: 4.36, ibsPercent: 0.040 });
  assert.equal(r.creditoPresumidoCbs, 417.78);
  assert.equal(r.creditoPresumidoIbs, 4.00);
  assert.equal(r.creditoPresumidoTotal, 421.78);
  assert.match(r.fonte, /Portaria nº 17\/2026/);
});

test('tabela rural completa da Portaria 17/2026', () => {
  const esperado = {
    rural_grupo_1: [2.32, 0.022], rural_grupo_2: [2.59, 0.025],
    rural_grupo_3: [4.36, 0.040], rural_grupo_4: [4.08, 0.038],
    rural_integrado: [1.58, 0.015], rural_geral: [3.12, 0.029]
  };
  for (const [chave, [cbs, ibs]] of Object.entries(esperado)) {
    const r = calcularCreditoPresumido2027({ valorOperacao: 10000, enquadramentoDeclarado: chave, ano: 2027 });
    assert.deepEqual(r.percentuais, { cbsPercent: cbs, ibsPercent: ibs }, chave);
  }
});

test('sem declaração não calcula e crédito é null', () => {
  for (const enquadramentoDeclarado of [null, undefined, '', 'nao_declarado']) {
    const r = calcularCreditoPresumido2027({ valorOperacao: 10000, enquadramentoDeclarado, ano: 2027 });
    assert.equal(r.calculado, false);
    assert.equal(r.motivo, 'nao_declarado');
    assert.equal(r.creditoPresumidoTotal, null);
    assert.equal(r.credito, null);
    assert.deepEqual(r.percentuais, { cbsPercent: null, ibsPercent: null });
  }
});

test('ano fora de 2027 não calcula', () => {
  const r = calcularCreditoPresumido2027({ valorOperacao: 10000, enquadramentoDeclarado: 'tac_mei', ano: 2028 });
  assert.equal(r.calculado, false);
  assert.equal(r.motivo, 'ano_fora_de_2027');
  assert.equal(r.creditoPresumidoTotal, null);
});

test('enquadramento desconhecido e valor inválido param a conta', () => {
  assert.throws(() => calcularCreditoPresumido2027({ valorOperacao: 10000, enquadramentoDeclarado: 'outro', ano: 2027 }), /não reconhecido/);
  assert.throws(() => calcularCreditoPresumido2027({ enquadramentoDeclarado: 'tac_mei', ano: 2027 }), /valor da operação/);
});

let server, base;
before(async () => {
  server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test('endpoint POST /api/credito-presumido-2027', async () => {
  const post = (corpo) => fetch(`${base}/api/credito-presumido-2027`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo)
  });
  const r = await post({ valorOperacao: 10000, enquadramentoDeclarado: 'tac_mei', ano: 2027 });
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.creditoPresumidoCbs, 428.79);
  assert.equal(d.creditoPresumidoIbs, 5.40);

  const sem = await (await post({ valorOperacao: 10000, enquadramentoDeclarado: '', ano: 2027 })).json();
  assert.equal(sem.calculado, false);
  assert.equal(sem.motivo, 'nao_declarado');
  assert.equal(sem.credito, null);
});
