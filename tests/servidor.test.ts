// servidor.test.ts — API em 127.0.0.1, porta efêmera. A sonda testada
// aqui aponta para portas locais fechadas (offline sem erro fatal) e
// para o próprio servidor de teste via sondarPortaLoopback.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";
import { sondarPortaLoopback } from "../src/sonda.ts";

let servidor: Server;
let base: string;
let portaReal: number;

async function chamar(caminho: string, metodo = "GET", corpo?: unknown) {
  const r = await fetch(`${base}${caminho}`, {
    method: metodo,
    headers: { "content-type": "application/json" },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  return { status: r.status, dados: (await r.json().catch(() => ({}))) as Record<string, any> };
}

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  portaReal = (servidor.address() as AddressInfo).port;
  base = `http://127.0.0.1:${portaReal}`;
});

after(async () => {
  await new Promise<void>((resolve) => servidor.close(() => resolve()));
});

test("GET / serve a sala de controle sem CDN", async () => {
  const r = await fetch(`${base}/`);
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /SALA DE CONTROLE DA FAMÍLIA 6XX/);
  assert.match(html, /PAINEL SINÓPTICO 600–628/);
  assert.match(html, /SIMULAÇÃO LOCAL/);
  assert.match(html, /SONDAR LOCALHOST/);
  assert.doesNotMatch(html, /https?:\/\/(?!127\.0\.0\.1)/);
});

test("GET /api/health", async () => {
  const { status, dados } = await chamar("/api/health");
  assert.equal(status, 200);
  assert.equal(dados.ok, true);
  assert.equal(dados.agente, "ara629-central-de-automacoes");
  assert.equal(dados.porta, 6290);
  assert.equal(dados.total, 29);
});

test("GET /api/catalogo e busca", async () => {
  const tudo = await chamar("/api/catalogo");
  assert.equal(tudo.dados.total, 29);
  assert.equal(tudo.dados.agentes[0].nome, "Orquestrador");
  assert.deepEqual(tudo.dados.estatisticas.porLinguagem, { Go: 8, TypeScript: 7, Python: 7, Rust: 7 });
  const ponte = await chamar("/api/catalogo?busca=ponte");
  assert.deepEqual(ponte.dados.agentes.map((a: any) => a.numero), [602, 603, 618, 619, 620]);
});

test("GET /api/demo é simulação rotulada", async () => {
  const { dados } = await chamar("/api/demo");
  assert.deepEqual(dados.statusSimulado, { online: 22, degradado: 3, offline: 4 });
  assert.match(dados.origemStatus, /simulação local/);
  assert.equal(dados.painel.length, 29);
});

test("POST /api/sonda em porta local fechada responde offline, sem erro fatal", async () => {
  // 6280 pode estar fechada ou não no ambiente; o contrato é responder
  // 200 com status online/offline e origem loopback, nunca quebrar.
  const { status, dados } = await chamar("/api/sonda", "POST", { numeros: [628] });
  assert.equal(status, 200);
  assert.equal(dados.resultados.length, 1);
  assert.equal(dados.resultados[0].host, "127.0.0.1");
  assert.equal(dados.resultados[0].porta, 6280);
  assert.ok(["online", "offline"].includes(dados.resultados[0].status));
});

test("POST /api/sonda recusa fora da faixa e host externo", async () => {
  assert.equal((await chamar("/api/sonda", "POST", { numeros: [629] })).status, 400);
  assert.equal((await chamar("/api/sonda", "POST", { numeros: [600], host: "exemplo.com" })).status, 400);
  assert.equal((await chamar("/api/sonda", "POST", { numeros: "600" })).status, 400);
});

test("sondarPortaLoopback enxerga o servidor de teste online", async () => {
  const r = await sondarPortaLoopback(portaReal, 1000);
  assert.equal(r.online, true);
  assert.match(r.detalhe, /HTTP 200/);
});

test("sondarPortaLoopback recusa host externo e porta fechada vira offline", async () => {
  await assert.rejects(() => sondarPortaLoopback(6290, 100, "exemplo.com"), /não é 127\.0\.0\.1/);
  const fechada = await sondarPortaLoopback(1, 300).catch(() => null);
  // Porta 1 local: recusada ou sem permissão — nunca online.
  if (fechada) assert.equal(fechada.online, false);
});

test("rota desconhecida é 404", async () => {
  assert.equal((await chamar("/api/nada")).status, 404);
});
