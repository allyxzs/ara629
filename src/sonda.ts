// sonda.ts — sonda real, só loopback, só quando o usuário pede.
// GET http://127.0.0.1:NNN0/api/health com timeout curto. Porta fechada
// vira "offline" no relatório, nunca erro fatal. Nenhum host externo:
// o alvo passa por alvoSonda() (catalogo.ts) antes de abrir socket.

import { get } from "node:http";
import { alvoSonda, agente, ErroCentral, HOST_SONDA } from "./catalogo.ts";

export interface ResultadoSonda {
  numero: number;
  nome: string;
  host: string;
  porta: number;
  status: "online" | "offline";
  detalhe: string;
  latenciaMs: number | null;
  origem: "sonda local 127.0.0.1";
}

/** Sonda uma porta loopback específica (usada pelos testes em porta efêmera). */
export function sondarPortaLoopback(
  porta: number,
  timeoutMs = 450,
  host: string = HOST_SONDA,
): Promise<{ online: boolean; detalhe: string; latenciaMs: number | null }> {
  if (host !== HOST_SONDA) {
    return Promise.reject(new ErroCentral(`sonda recusada: host ${JSON.stringify(host)} não é 127.0.0.1`));
  }
  if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
    return Promise.reject(new ErroCentral(`porta inválida: ${porta}`));
  }
  const inicio = Date.now();
  return new Promise((resolve) => {
    const req = get({ host: HOST_SONDA, port: porta, path: "/api/health", timeout: timeoutMs }, (res) => {
      res.resume();
      res.on("end", () => {
        const ok = (res.statusCode ?? 0) >= 200 && (res.statusCode ?? 0) < 300;
        resolve({
          online: ok,
          detalhe: ok ? `health respondeu HTTP ${res.statusCode}` : `health respondeu HTTP ${res.statusCode}`,
          latenciaMs: Date.now() - inicio,
        });
      });
    });
    req.on("timeout", () => {
      req.destroy();
      resolve({ online: false, detalhe: `sem resposta em ${timeoutMs} ms`, latenciaMs: null });
    });
    req.on("error", (erro: NodeJS.ErrnoException) => {
      const detalhe =
        erro.code === "ECONNREFUSED" ? "porta fechada (agente desligado)" : `sem conexão (${erro.code ?? erro.message})`;
      resolve({ online: false, detalhe, latenciaMs: null });
    });
  });
}

export async function sondarAgente(numero: number, timeoutMs = 450): Promise<ResultadoSonda> {
  const alvo = alvoSonda(numero);
  const r = await sondarPortaLoopback(alvo.porta, timeoutMs, alvo.host);
  return {
    numero: alvo.numero,
    nome: agente(alvo.numero).nome,
    host: alvo.host,
    porta: alvo.porta,
    status: r.online ? "online" : "offline",
    detalhe: r.detalhe,
    latenciaMs: r.latenciaMs,
    origem: "sonda local 127.0.0.1",
  };
}

export async function sondarAgentes(numeros: number[], timeoutMs = 450): Promise<ResultadoSonda[]> {
  return Promise.all(numeros.map((n) => sondarAgente(n, timeoutMs)));
}
