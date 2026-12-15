// catalogo.test.ts — catálogo 600–628, busca, estatísticas, simulação
// e a validação que impede a sonda de sair do loopback.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  alvoSonda, buscar, CATALOGO, ErroCentral, estatisticas,
  linguagemDo, painelSimulado, portaDo, resumoStatus, validarNumerosSonda,
} from "../src/catalogo.ts";

test("catálogo tem 29 agentes, 600–628 sem buraco", () => {
  assert.equal(CATALOGO.length, 29);
  assert.deepEqual(CATALOGO.map((a) => a.numero), Array.from({ length: 29 }, (_, i) => 600 + i));
});

test("nomes e funções da família 6xx", () => {
  assert.equal(CATALOGO[0].nome, "Orquestrador");
  assert.equal(CATALOGO[4].nome, "Webhooks Hub");
  assert.equal(CATALOGO[28].nome, "Sentinela Web");
  assert.match(CATALOGO[13].funcao, /Clientes/);
});

test("ciclo de linguagens Go/TS/Python/Rust a partir do 600", () => {
  assert.equal(linguagemDo(600), "Go");
  assert.equal(linguagemDo(601), "TypeScript");
  assert.equal(linguagemDo(602), "Python");
  assert.equal(linguagemDo(603), "Rust");
  assert.equal(linguagemDo(628), "Go");
});

test("porta é NNN0", () => {
  assert.equal(portaDo(600), 6000);
  assert.equal(portaDo(628), 6280);
  for (const a of CATALOGO) assert.equal(a.porta, a.numero * 10);
});

test("estatísticas por linguagem somam 29", () => {
  const s = estatisticas();
  assert.equal(s.total, 29);
  assert.deepEqual(s.porLinguagem, { Go: 8, TypeScript: 7, Python: 7, Rust: 7 });
  assert.deepEqual(s.portas, { primeira: 6000, ultima: 6280 });
});

test("busca ponte acha os cinco agentes-ponte", () => {
  assert.deepEqual(buscar("ponte").map((a) => a.numero), [602, 603, 618, 619, 620]);
});

test("busca ignora acento e caixa", () => {
  assert.deepEqual(buscar("SINCRONIZADOR").map((a) => a.numero), [601, 617]);
  assert.deepEqual(buscar("automacoes").map((a) => a.numero), [623]);
  assert.deepEqual(buscar("notificacoes").map((a) => a.numero), [611]);
});

test("busca por linguagem, número e objeto", () => {
  assert.equal(buscar("rust").length, 7);
  assert.deepEqual(buscar("614").map((a) => a.nome), ["Faturas Automáticas"]);
  assert.deepEqual(buscar("rolodex").map((a) => a.numero), [613]);
  assert.equal(buscar("").length, 29);
});

test("simulação local é determinística e rotulada", () => {
  const a = painelSimulado();
  const b = painelSimulado();
  assert.deepEqual(a, b);
  assert.ok(a.every((l) => l.origem === "simulação local"));
  assert.deepEqual(resumoStatus(a), { online: 22, degradado: 3, offline: 4 });
  assert.deepEqual(a.filter((l) => l.status === "offline").map((l) => l.numero), [604, 611, 619, 626]);
});

test("alvo da sonda é sempre 127.0.0.1:NNN0/api/health", () => {
  assert.deepEqual(alvoSonda(605), { numero: 605, host: "127.0.0.1", porta: 6050, caminho: "/api/health" });
});

test("sonda recusa fora da faixa e host externo", () => {
  for (const n of [599, 629, 0, -1, 600.5, "600", null]) {
    assert.throws(() => alvoSonda(n), ErroCentral, String(n));
  }
  assert.throws(() => alvoSonda(600, "exemplo.com"), /não é 127\.0\.0\.1/);
  assert.throws(() => alvoSonda(600, "192.168.0.10"), ErroCentral);
  assert.equal(alvoSonda(600, "127.0.0.1").porta, 6000);
});

test("validarNumerosSonda: padrão todos, dedup e recusa inválido", () => {
  assert.equal(validarNumerosSonda(undefined).length, 29);
  assert.deepEqual(validarNumerosSonda([628, 600, 600]), [600, 628]);
  assert.throws(() => validarNumerosSonda([]), ErroCentral);
  assert.throws(() => validarNumerosSonda([700]), ErroCentral);
  assert.throws(() => validarNumerosSonda("600"), ErroCentral);
});
