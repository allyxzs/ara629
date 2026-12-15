// grafico.ts — assets/grafico.svg gerado pelo próprio código.
// Painel sinóptico em SVG: 29 lâmpadas (simulação local rotulada),
// barras por linguagem e resumo de status. Determinístico byte a byte.

import { estatisticas, painelSimulado, resumoStatus } from "./catalogo.ts";

const COR = { online: "#39d353", degradado: "#e8a13a", offline: "#5a6672" } as const;
const COR_LING: Record<string, string> = { Go: "#00add8", TypeScript: "#3178c6", Python: "#e8c33a", Rust: "#dea584" };

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
}

export function gerarGrafico(): string {
  const painel = painelSimulado();
  const stats = estatisticas();
  const status = resumoStatus(painel);
  const W = 920;
  const H = 560;
  const partes: string[] = [];
  partes.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Painel sinóptico da família 6xx">`);
  partes.push(`<rect width="${W}" height="${H}" fill="#141a20"/>`);
  partes.push(`<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="14" fill="#1d262f" stroke="#3d4c5a" stroke-width="2"/>`);
  partes.push(`<text x="44" y="62" font-family="monospace" font-size="24" fill="#e8eef4">ARA 629 · CENTRAL DE AUTOMAÇÕES</text>`);
  partes.push(`<text x="44" y="88" font-family="monospace" font-size="13" fill="#93a5b5">sala de controle da família 6xx — painel sinóptico 600–628 · lâmpadas: simulação local da demo</text>`);

  // Grade de lâmpadas: 10 colunas, linhas de 10/10/9.
  painel.forEach((a, i) => {
    const col = i % 10;
    const lin = Math.floor(i / 10);
    const x = 64 + col * 82;
    const y = 140 + lin * 86;
    partes.push(`<rect x="${x - 34}" y="${y - 34}" width="68" height="72" rx="8" fill="#232f3a" stroke="#3d4c5a"/>`);
    partes.push(`<circle cx="${x}" cy="${y - 8}" r="13" fill="${COR[a.status]}" stroke="#0c1116" stroke-width="2"/>`);
    partes.push(`<text x="${x}" y="${y + 22}" text-anchor="middle" font-family="monospace" font-size="14" fill="#e8eef4">${a.numero}</text>`);
    partes.push(`<text x="${x}" y="${y + 34}" text-anchor="middle" font-family="monospace" font-size="8" fill="#93a5b5">${esc(a.linguagem)}</text>`);
  });

  const baseY = 140 + 3 * 86 + 6;
  partes.push(`<text x="44" y="${baseY}" font-family="monospace" font-size="14" fill="#e8eef4">● ${status.online} online · ◐ ${status.degradado} degradado · ○ ${status.offline} offline (simulação local)</text>`);

  // Barras por linguagem.
  const linguagens = Object.entries(stats.porLinguagem);
  linguagens.forEach(([nome, qtd], i) => {
    const x = 44 + i * 218;
    const y = baseY + 22;
    const largura = qtd * 20;
    partes.push(`<text x="${x}" y="${y + 12}" font-family="monospace" font-size="12" fill="#c7d3de">${esc(nome)} ${qtd}</text>`);
    partes.push(`<rect x="${x}" y="${y + 18}" width="180" height="12" rx="3" fill="#232f3a"/>`);
    partes.push(`<rect x="${x}" y="${y + 18}" width="${largura}" height="12" rx="3" fill="${COR_LING[nome]}"/>`);
  });

  partes.push(`<text x="44" y="${H - 34}" font-family="monospace" font-size="11" fill="#93a5b5">sonda real só a pedido do usuário, só 127.0.0.1:NNN0/api/health · catálogo de ${stats.total} agentes, portas ${stats.portas.primeira}–${stats.portas.ultima}</text>`);
  partes.push(`</svg>`);
  return partes.join("\n") + "\n";
}
