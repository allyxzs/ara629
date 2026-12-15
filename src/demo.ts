// demo.ts — demonstração determinística e 100% offline do ARA 629.
// O quadro de lâmpadas é uma SIMULAÇÃO LOCAL rotulada como tal: nenhum
// socket é aberto aqui. A sonda real só roda a pedido do usuário
// (comando `sonda` ou POST /api/sonda) e só contra 127.0.0.1:NNN0.

import { buscar, estatisticas, painelSimulado, resumoStatus } from "./catalogo.ts";

export function executarDemo() {
  const painel = painelSimulado();
  const stats = estatisticas();
  const status = resumoStatus(painel);
  const buscaPonte = buscar("ponte").map((a) => a.numero);
  const buscaSincronizador = buscar("sincronizador").map((a) => a.numero);
  return {
    agente: "ara629-central-de-automacoes",
    familia: "6xx Automação & Integrações",
    faixa: "600–628",
    total: stats.total,
    porLinguagem: stats.porLinguagem,
    portas: stats.portas,
    statusSimulado: status,
    origemStatus: "simulação local (demo offline, nenhuma conexão foi feita)",
    buscas: { ponte: buscaPonte, sincronizador: buscaSincronizador },
    painel,
  };
}

export function relatorioDemo(): string {
  const d = executarDemo();
  const lampada = { online: "●", degradado: "◐", offline: "○" } as const;
  const linhas = d.painel.map(
    (a) => `  ${lampada[a.status]} ${a.numero} ${a.nome} — ${a.linguagem}, 127.0.0.1:${a.porta} [${a.status}]`,
  );
  return [
    "ARA 629 · Central de Automações — demonstração (offline, determinística)",
    "Sala de controle da família 6xx: painel sinóptico dos agentes 600–628.",
    "",
    `Catálogo: ${d.total} agentes (${d.faixa}), portas ${d.portas.primeira}–${d.portas.ultima} (NNN0).`,
    `Por linguagem: Go ${d.porLinguagem.Go} · TypeScript ${d.porLinguagem.TypeScript} · Python ${d.porLinguagem.Python} · Rust ${d.porLinguagem.Rust}.`,
    `Quadro de lâmpadas: ${d.statusSimulado.online} online · ${d.statusSimulado.degradado} degradado · ${d.statusSimulado.offline} offline.`,
    `Origem do quadro: ${d.origemStatus}.`,
    `Busca "ponte" → ${d.buscas.ponte.join(", ")} (${d.buscas.ponte.length} agentes).`,
    `Busca "sincronizador" → ${d.buscas.sincronizador.join(", ")} (${d.buscas.sincronizador.length} agentes).`,
    "",
    "Painel sinóptico (simulação local):",
    ...linhas,
    "",
    "Para o estado real, peça a sonda: ./bin/ara629 sonda 600 605 628",
    "Ela só fala com 127.0.0.1:NNN0/api/health — nunca com host externo.",
  ].join("\n");
}
