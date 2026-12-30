// Servidor local, só biblioteca padrão do Node. Ouve apenas no loopback,
// sem conta, sem e-mail, sem banco e sem rede externa.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { rebalanceContract, classificarInstrumento, compararCargaEfetiva } from './contratos.mjs';
import { calcularCreditoPresumido2027 } from './credito-presumido-2027.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(here, '..', 'public');
const host = process.env.HOST || '127.0.0.1';
if (!['127.0.0.1', 'localhost', '::1'].includes(host)) {
  console.error(`HOST fora do loopback recusado: ${host}. Esta aplicação é local.`);
  process.exit(1);
}
const port = Number(process.env.PORT || 4173);

function json(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(body) });
  res.end(body);
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1_000_000) throw new Error('Corpo da requisição grande demais.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

export function createAppServer() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${host}:${port}`);
      if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
        const html = await readFile(path.join(publicDir, 'index.html'));
        res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        res.end(html);
        return;
      }
      if (req.method === 'GET' && url.pathname === '/api/health') {
        json(res, 200, { ok: true, aplicacao: 'reequilibrio-contratual-reforma-tributaria', local: true });
        return;
      }
      if (req.method === 'POST' && url.pathname === '/api/reequilibrio') {
        json(res, 200, rebalanceContract(await readJson(req)));
        return;
      }
      if (req.method === 'POST' && url.pathname === '/api/instrumento') {
        json(res, 200, classificarInstrumento(await readJson(req)));
        return;
      }
      if (req.method === 'POST' && url.pathname === '/api/carga-efetiva') {
        json(res, 200, compararCargaEfetiva(await readJson(req)));
        return;
      }
      if (req.method === 'POST' && url.pathname === '/api/credito-presumido-2027') {
        json(res, 200, calcularCreditoPresumido2027(await readJson(req)));
        return;
      }
      json(res, 404, { erro: 'Rota não encontrada.' });
    } catch (err) {
      json(res, 400, { erro: String(err?.message || err) });
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  createAppServer().listen(port, host, () => {
    console.log(`Reequilíbrio contratual em http://${host}:${port} (local, sem conta)`);
  });
}
