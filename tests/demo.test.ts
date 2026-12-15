// demo.test.ts — demo offline determinística e gráfico byte a byte.
import { test } from "node:test";
import assert from "node:assert/strict";
import { executarDemo, relatorioDemo } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";

test("demo traz os valores fixos do painel", () => {
  const d = executarDemo();
  assert.equal(d.total, 29);
  assert.deepEqual(d.porLinguagem, { Go: 8, TypeScript: 7, Python: 7, Rust: 7 });
  assert.deepEqual(d.statusSimulado, { online: 22, degradado: 3, offline: 4 });
  assert.deepEqual(d.buscas.ponte, [602, 603, 618, 619, 620]);
  assert.deepEqual(d.buscas.sincronizador, [601, 617]);
  assert.equal(d.painel.length, 29);
});

test("demo rotula a simulação e não finge conexão viva", () => {
  const texto = relatorioDemo();
  assert.match(texto, /simulação local/);
  assert.match(texto, /nenhuma conexão foi feita/);
  assert.match(texto, /22 online · 3 degradado · 4 offline/);
  assert.match(texto, /127\.0\.0\.1:NNN0/);
});

test("demo é determinística", () => {
  assert.equal(relatorioDemo(), relatorioDemo());
  assert.deepEqual(executarDemo(), executarDemo());
});

test("gráfico é SVG determinístico com as 29 lâmpadas", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.match(svg, /^<svg /);
  assert.equal((svg.match(/<circle/g) ?? []).length, 29);
  assert.match(svg, /simulação local/);
  assert.match(svg, /22 online/);
});
