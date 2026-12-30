// Nota de limite de documento fiscal e recolhimento (Atos Conjuntos
// RFB/CGIBS nº 12, 15 e 27/2026; Atos Técnicos Conjuntos nº 15, 16 e
// 17/2026): este repo fala de calendário jan-fev/março de 2027 e de
// fornecedor do Simples, então declara o limite no resultado, na tela,
// no CSV e no README. Sem cálculo novo.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rebalanceContract, NOTA_LIMITE_DOCUMENTO_FISCAL_ATOS_12_15_27 } from '../src/contratos.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('resultado de 2027 carrega a nota, sem número novo', () => {
  const r = rebalanceContract({ ano: 2027, mes: 3, contratantePublico: true, issPercent: 5,
    bdiOriginal: {}, bdiReequilibrado: {}, itens: [{ descricao: 'Obra', quantidade: 1, custoUnitarioBase: 147169.94 }] });
  assert.equal(r.valorGlobalReequilibrado, 156021.4);
  const texto = r.observacoesLegais.join('\n');
  assert.ok(texto.includes(NOTA_LIMITE_DOCUMENTO_FISCAL_ATOS_12_15_27));
  assert.match(texto, /NT SE\/CGNFS-e nº 008 v1\.03 da NFS-e \(Ato Técnico Conjunto nº 15\/2026\)/);
  assert.match(texto, /NT 2025\.002-RTC v1\.61 da NF-e modelo 55\/NFC-e modelo 65 \(Ato Técnico Conjunto nº 16\/2026\)/);
  assert.match(texto, /Documento OpenAPI 1\.2\.0/);
  assert.match(texto, /18 documentos fiscais eletrônicos do Ato Conjunto RFB\/CGIBS nº 12\/2026 \(208 artigos, da NF-e modelo 55 à NF-e ABI modelo 77, com DeRE\)/);
  assert.match(texto, /obrigatoriedade de DF-e começa em 01\/03\/2027 .* condomínio edilício, nas locações de bens móveis .* Simples Nacional não optante pelo regime regular/);
  assert.match(texto, /recolhimento transitório de janeiro a outubro de 2027 do Ato Conjunto RFB\/CGIBS nº 15\/2026/);
  const jan = rebalanceContract({ ano: 2027, mes: 1, contratantePublico: true, issPercent: 5,
    bdiOriginal: {}, bdiReequilibrado: {}, itens: [{ descricao: 'Obra', quantidade: 1, custoUnitarioBase: 1000 }] });
  assert.ok(jan.observacoesLegais.join('\n').includes(NOTA_LIMITE_DOCUMENTO_FISCAL_ATOS_12_15_27));
});

test('README, tela e CSV declaram o mesmo limite', () => {
  const readme = fs.readFileSync(path.join(raiz, 'README.md'), 'utf-8');
  const tela = fs.readFileSync(path.join(raiz, 'public/index.html'), 'utf-8');
  for (const trecho of ['NT SE/CGNFS-e nº 008 v1.03', 'NT 2025.002-RTC v1.61',
    'NF-e ABI modelo 77', '01/03/2027', 'janeiro a\n  outubro de 2027 do Ato nº 15/2026']) {
    assert.ok(readme.includes(trecho), `README: ${trecho}`);
  }
  for (const trecho of ['NT SE/CGNFS-e nº 008 v1.03', 'NT 2025.002-RTC v1.61',
    'NF-e ABI modelo 77', '01/03/2027', 'janeiro a outubro de 2027 do Ato nº 15/2026',
    "(ultimo.observacoesLegais||[]).map(o=>['Observação',o])"]) {
    assert.ok(tela.includes(trecho), `tela: ${trecho}`);
  }
});
