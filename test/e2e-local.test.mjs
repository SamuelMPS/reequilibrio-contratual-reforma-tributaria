import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../src/server.mjs';

let server, base;
before(async () => {
  server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test('página inicial sobe local', async () => {
  const r = await fetch(`${base}/`);
  assert.equal(r.status, 200);
  assert.match(await r.text(), /Reequilíbrio contratual/);
});

test('health responde', async () => {
  const r = await fetch(`${base}/api/health`);
  assert.equal((await r.json()).ok, true);
});

test('reequilíbrio pela API fecha o caso-ouro D09', async () => {
  const r = await fetch(`${base}/api/reequilibrio`, { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ano: 2027, mes: 3, contratantePublico: true, issPercent: 5,
      bdiOriginal: {}, bdiReequilibrado: {}, itens: [{ descricao: 'Obra', quantidade: 1, custoUnitarioBase: 147169.94 }] }) });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).valorGlobalReequilibrado, 156021.40); // 147.169,94 x 1,0601445 (6,331% sobre 95%)
});

test('rota inexistente é 404', async () => {
  assert.equal((await fetch(`${base}/nada`)).status, 404);
});
