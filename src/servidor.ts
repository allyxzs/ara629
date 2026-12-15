// servidor.ts — sala de controle web do ARA 629 em 127.0.0.1:6290.
// GET / (painel sinóptico), GET /api/health, GET /api/catalogo,
// GET /api/demo (simulação local rotulada), POST /api/sonda (sonda
// real só loopback, só a pedido). Sem rede externa em nenhum caminho.

import { createServer, type Server } from "node:http";
import { buscar, CATALOGO, ErroCentral, estatisticas, validarNumerosSonda, alvoSonda } from "./catalogo.ts";
import { executarDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";
import { sondarAgentes } from "./sonda.ts";

export const PORTA_PADRAO = 6290;
export const HOST = "127.0.0.1";

function json(res: import("node:http").ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados, null, 2) + "\n";
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(corpo);
}

async function lerCorpo(req: import("node:http").IncomingMessage): Promise<Record<string, unknown>> {
  const partes: Buffer[] = [];
  for await (const parte of req) partes.push(parte as Buffer);
  const texto = Buffer.concat(partes).toString("utf8").trim();
  if (!texto) return {};
  const dados = JSON.parse(texto) as unknown;
  if (typeof dados !== "object" || dados === null || Array.isArray(dados)) {
    throw new ErroCentral("corpo deve ser um objeto JSON, ex.: {\"numeros\":[600,605]}");
  }
  return dados as Record<string, unknown>;
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", `http://${HOST}:${PORTA_PADRAO}`);
      const caminho = url.pathname;

      if (req.method === "GET" && caminho === "/") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        res.end(paginaHtml());
        return;
      }
      if (req.method === "GET" && (caminho === "/api/health" || caminho === "/api/saude")) {
        json(res, 200, {
          ok: true,
          agente: "ara629-central-de-automacoes",
          nome: "Central de Automações",
          familia: "6xx Automação & Integrações",
          host: HOST,
          porta: PORTA_PADRAO,
          catalogo: "600–628",
          total: CATALOGO.length,
        });
        return;
      }
      if (req.method === "GET" && caminho === "/api/catalogo") {
        const termo = url.searchParams.get("busca") ?? "";
        const agentes = termo ? buscar(termo) : CATALOGO;
        json(res, 200, {
          agente: "ara629-central-de-automacoes",
          faixa: "600–628",
          total: agentes.length,
          estatisticas: estatisticas(),
          agentes,
        });
        return;
      }
      if (req.method === "GET" && caminho === "/api/demo") {
        json(res, 200, executarDemo());
        return;
      }
      if (req.method === "POST" && caminho === "/api/sonda") {
        const corpo = await lerCorpo(req);
        // Host externo pedido explicitamente é recusado antes de sondar.
        if (corpo.host !== undefined) alvoSonda(600, corpo.host);
        const numeros = validarNumerosSonda(corpo.numeros);
        const resultados = await sondarAgentes(numeros);
        json(res, 200, {
          origem: "sonda local 127.0.0.1 (a pedido do usuário)",
          resumo: {
            online: resultados.filter((r) => r.status === "online").length,
            offline: resultados.filter((r) => r.status === "offline").length,
            total: resultados.length,
          },
          resultados,
        });
        return;
      }
      json(res, 404, { erro: `rota não encontrada: ${req.method} ${caminho}` });
    } catch (erro) {
      if (erro instanceof ErroCentral || erro instanceof SyntaxError) {
        json(res, 400, { erro: erro.message });
      } else {
        json(res, 500, { erro: "erro interno da Central" });
      }
    }
  });
}

export function servir(porta = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, HOST, () => {
    console.log(`ARA 629 · Central de Automações — sala de controle em http://${HOST}:${porta}/`);
    console.log("Painel sinóptico 600–628 (simulação local até você pedir a sonda). Ctrl+C para desligar.");
  });
  return servidor;
}
