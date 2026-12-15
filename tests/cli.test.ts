// cli.test.ts — comandos pelo bin/ara629 (processo real, offline).
// A sonda da CLI é testada só na recusa (fora da faixa), sem socket.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(raiz, "bin", "ara629");

function rodar(...args: string[]): string {
  return execFileSync(bin, args, { encoding: "utf8", cwd: raiz });
}

test("--version e --help", () => {
  assert.match(rodar("--version"), /ara629-central-de-automacoes 1\.0\.0/);
  assert.match(rodar("--help"), /Central de Automações/);
  assert.match(rodar("--help"), /sonda 600 605 628/);
});

test("demo e demo --json", () => {
  const texto = rodar("demo");
  assert.match(texto, /29 agentes/);
  assert.match(texto, /simulação local/);
  const dados = JSON.parse(rodar("demo", "--json"));
  assert.equal(dados.total, 29);
  assert.deepEqual(dados.statusSimulado, { online: 22, degradado: 3, offline: 4 });
});

test("catalogo e catalogo --json", () => {
  assert.match(rodar("catalogo"), /600 {2}Orquestrador/);
  const dados = JSON.parse(rodar("catalogo", "--json"));
  assert.equal(dados.agentes.length, 29);
  assert.equal(dados.agentes[28].porta, 6280);
});

test("busca pelo terminal", () => {
  const saida = rodar("busca", "ponte");
  assert.match(saida, /5 agente\(s\)/);
  assert.match(saida, /Ponte GitHub/);
});

test("grafico imprime o SVG do painel", () => {
  const svg = rodar("grafico");
  assert.match(svg, /^<svg /);
  assert.equal((svg.match(/<circle/g) ?? []).length, 29);
});

test("sonda fora da faixa é recusada sem sondar nada", () => {
  const r = spawnSync(bin, ["sonda", "629"], { encoding: "utf8", cwd: raiz });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /não é um agente de 600 a 628/);
  const r2 = spawnSync(bin, ["sonda", "abc"], { encoding: "utf8", cwd: raiz });
  assert.equal(r2.status, 2);
});

test("comando desconhecido sai com código 2", () => {
  const r = spawnSync(bin, ["explodir"], { encoding: "utf8", cwd: raiz });
  assert.equal(r.status, 2);
});
