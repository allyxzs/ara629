// main.ts — CLI do ARA 629 Central de Automações.
//
//   bin/ara629 demo [--json]          demonstração offline (simulação rotulada)
//   bin/ara629 catalogo [--json]      catálogo 600–628 com estatísticas
//   bin/ara629 busca <termo>          busca por nome/função/linguagem/número
//   bin/ara629 sonda [num...]         sonda real SÓ 127.0.0.1:NNN0/api/health
//   bin/ara629 grafico [arquivo]      SVG determinístico do painel
//   bin/ara629 serve [--porta 6290]   sala de controle web local
//   bin/ara629 --version | --help
//
// Demo/testes nunca abrem socket. A sonda só roda quando o usuário
// pede, e só contra a própria máquina — host externo é recusado.

import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { buscar, CATALOGO, ErroCentral, estatisticas, validarNumerosSonda } from "./catalogo.ts";
import { executarDemo, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";
import { sondarAgentes } from "./sonda.ts";

export const VERSAO = "1.0.0";

const AJUDA = `ARA 629 · Central de Automações ${VERSAO}
A sala de controle da família 6xx.

Catálogo/hub dos agentes 600–628 (Automação & Integrações) em
TypeScript no Node 22+, zero dependências, tudo local e privado.
O painel nasce em simulação local rotulada; o estado real só vem
da sonda que você pede — e ela só fala com 127.0.0.1:NNN0.

Uso:
  ./bin/ara629 demo                 demonstração offline (simulação local)
  ./bin/ara629 demo --json          a mesma demo em JSON
  ./bin/ara629 catalogo             catálogo 600–628 + estatísticas
  ./bin/ara629 catalogo --json      catálogo em JSON
  ./bin/ara629 busca ponte          busca por termo (sem acento)
  ./bin/ara629 sonda                sonda real dos 29 em 127.0.0.1:NNN0
  ./bin/ara629 sonda 600 605 628    sonda só esses agentes
  ./bin/ara629 grafico              imprime assets/grafico.svg
  ./bin/ara629 grafico arq.svg      grava o gráfico em arq.svg
  ./bin/ara629 serve                sala de controle em http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara629 --version            versão
  ./bin/ara629 --help               esta ajuda
`;

function linhaAgente(a: (typeof CATALOGO)[number]): string {
  return `${a.numero}  ${a.nome} — ${a.funcao} [${a.linguagem}, 127.0.0.1:${a.porta}]`;
}

export async function executar(argv: string[]): Promise<number> {
  const [comando, ...args] = argv;
  try {
    switch (comando) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(AJUDA);
        return 0;
      case "--version":
      case "-v":
      case "version":
        console.log(`ara629-central-de-automacoes ${VERSAO}`);
        return 0;
      case "demo":
        if (args.includes("--json")) console.log(JSON.stringify(executarDemo(), null, 2));
        else console.log(relatorioDemo());
        return 0;
      case "catalogo": {
        const stats = estatisticas();
        if (args.includes("--json")) {
          console.log(JSON.stringify({ faixa: "600–628", estatisticas: stats, agentes: CATALOGO }, null, 2));
        } else {
          console.log(`Catálogo da família 6xx — ${stats.total} agentes (600–628)`);
          console.log(
            `Go ${stats.porLinguagem.Go} · TypeScript ${stats.porLinguagem.TypeScript} · Python ${stats.porLinguagem.Python} · Rust ${stats.porLinguagem.Rust} · portas ${stats.portas.primeira}–${stats.portas.ultima}`,
          );
          for (const a of CATALOGO) console.log(linhaAgente(a));
        }
        return 0;
      }
      case "busca": {
        const termo = args.join(" ").trim();
        if (!termo) throw new ErroCentral("uso: ./bin/ara629 busca <termo>  (ex.: busca ponte)");
        const achados = buscar(termo);
        console.log(`Busca "${termo}": ${achados.length} agente(s)`);
        for (const a of achados) console.log(linhaAgente(a));
        return 0;
      }
      case "sonda": {
        const numeros =
          args.length === 0
            ? validarNumerosSonda(undefined)
            : validarNumerosSonda(
                args.map((a) => {
                  const n = Number(a);
                  if (!Number.isInteger(n)) throw new ErroCentral(`"${a}" não é número de agente (600–628)`);
                  return n;
                }),
              );
        console.log(`Sondando ${numeros.length} agente(s) só em 127.0.0.1:NNN0/api/health…`);
        const resultados = await sondarAgentes(numeros);
        for (const r of resultados) {
          const lat = r.latenciaMs === null ? "" : ` (${r.latenciaMs} ms)`;
          console.log(`${r.status === "online" ? "●" : "○"} ${r.numero} ${r.nome} — ${r.status}: ${r.detalhe}${lat}`);
        }
        const online = resultados.filter((r) => r.status === "online").length;
        console.log(`Resumo da sonda local: ${online} online · ${resultados.length - online} offline de ${resultados.length}.`);
        return 0;
      }
      case "grafico": {
        const svg = gerarGrafico();
        if (args[0]) {
          writeFileSync(args[0], svg);
          console.log(`gráfico gravado em ${args[0]}`);
        } else {
          process.stdout.write(svg);
        }
        return 0;
      }
      case "serve": {
        const i = args.indexOf("--porta");
        const porta = i >= 0 ? Number(args[i + 1]) : PORTA_PADRAO;
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
          throw new ErroCentral(`porta inválida: ${args[i + 1]}`);
        }
        servir(porta);
        return 0;
      }
      default:
        console.error(`comando desconhecido: ${comando}\n`);
        console.error(AJUDA);
        return 2;
    }
  } catch (erro) {
    if (erro instanceof ErroCentral) {
      console.error(`erro: ${erro.message}`);
      return 2;
    }
    throw erro;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  executar(process.argv.slice(2)).then(
    (codigo) => {
      if (process.argv[2] !== "serve") process.exitCode = codigo;
    },
    (erro) => {
      console.error(erro);
      process.exitCode = 1;
    },
  );
}
