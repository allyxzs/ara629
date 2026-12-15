// catalogo.ts — núcleo do ARA 629 Central de Automações.
// Catálogo fixo da família 6xx (600–628), busca, estatísticas e a
// validação da sonda. A sonda real só fala com 127.0.0.1:NNN0 —
// nenhum host externo é aceito em nenhum caminho deste código.

export type Linguagem = "Go" | "TypeScript" | "Python" | "Rust";
export type StatusSimulado = "online" | "degradado" | "offline";

export interface Agente {
  numero: number;
  nome: string;
  funcao: string;
  linguagem: Linguagem;
  porta: number;
  objeto: string;
}

export const PRIMEIRO = 600;
export const ULTIMO = 628;
export const HOST_SONDA = "127.0.0.1";

// Ciclo de linguagens da família a partir do 600: Go, TS, Python, Rust.
const CICLO: Linguagem[] = ["Go", "TypeScript", "Python", "Rust"];
export function linguagemDo(numero: number): Linguagem {
  return CICLO[(numero - PRIMEIRO) % 4];
}
export function portaDo(numero: number): number {
  return numero * 10;
}

// Nome/função conforme a descrição da família 6xx; objeto = UI de cada um.
const DEFINICOES: Array<[number, string, string, string]> = [
  [600, "Orquestrador", "Workflows visuais que conectam serviços e agentes", "mesa de manobra ferroviária"],
  [601, "Sincronizador de Arquivos", "Pastas espelhadas entre dispositivos e nuvens", "dois armários de arquivo frente a frente"],
  [602, "Ponte de Calendários", "Agendas unificadas sem conflito", "ponte pênsil sobre o rio"],
  [603, "Ponte de Mensagens", "Caixa única para vários canais", "tubos pneumáticos de correio interno"],
  [604, "Webhooks Hub", "Receba, filtre e roteie webhooks com histórico", "painel de campainhas de hotel"],
  [605, "Agendador Universal", "Tarefas programadas", "torre do relógio"],
  [606, "Monitor de Mudanças", "Alerta quando página ou preço muda", "vitrine vigiada com lupa"],
  [607, "Backup Automático", "Cópias programadas e verificadas", "despensa de conservas"],
  [608, "Publicador Multicanal", "Um conteúdo, todas as redes", "prelo tipográfico"],
  [609, "Coletor de Feeds", "RSS, APIs e páginas num rio único", "mapa hidrográfico"],
  [610, "Transformador de Dados", "ETL visual de planilhas, APIs e bancos", "refinaria de tubulações"],
  [611, "Notificações Inteligentes", "Alertas certos, sem spam", "caixa de correio com bandeirinhas"],
  [612, "Formulários Vivos", "Respostas na planilha e no CRM", "prancheta de recepção"],
  [613, "CRM Leve", "Clientes, conversas e follow-ups", "rolodex giratório"],
  [614, "Faturas Automáticas", "Cobrança, lembrete e conciliação", "caixa registradora antiga"],
  [615, "Relatórios Programados", "Resumos no e-mail e no chat", "boletim telegráfico"],
  [616, "Arquivador de Chats", "Conversas salvas e pesquisáveis", "arquivo de gavetas"],
  [617, "Sincronizador de Notas", "Notas iguais em todos os apps", "cadernos ligados por barbante"],
  [618, "Ponte GitHub", "Issues, PRs e releases no fluxo", "quadro de oficina"],
  [619, "Ponte Social", "Métricas e posts num só lugar", "outdoor luminoso de praça"],
  [620, "Ponte IoT", "Sensores e dispositivos", "painel de caldeira"],
  [621, "RPA Pessoal", "Robôs para tarefas repetitivas no navegador", "autômato de relógio"],
  [622, "Fila de Tarefas", "Background, retry e histórico", "esteira de fábrica"],
  [623, "Regras Se-Então", "Automações em linguagem natural", "fileira de dominós"],
  [624, "Extrator de Anexos", "Anexos de e-mail organizados", "mesa de triagem postal"],
  [625, "Organizador Pro", "Downloads e pastas por regras vivas", "guarda-roupa de prateleiras"],
  [626, "Migração de Contas", "Troque de serviço levando os dados", "estação de embarque"],
  [627, "Espelho de Sites", "Cópias navegáveis de páginas", "espelho de moldura dourada"],
  [628, "Sentinela Web", "Disponibilidade e mudanças de sites", "guarita com radar circular"],
];

export const CATALOGO: Agente[] = DEFINICOES.map(([numero, nome, funcao, objeto]) => ({
  numero,
  nome,
  funcao,
  linguagem: linguagemDo(numero),
  porta: portaDo(numero),
  objeto,
}));

export class ErroCentral extends Error {}

export function agente(numero: number): Agente {
  const achado = CATALOGO.find((a) => a.numero === numero);
  if (!achado) {
    throw new ErroCentral(`agente ${numero} fora do catálogo 600–628 da família 6xx`);
  }
  return achado;
}

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** Busca por termo em número, nome, função, linguagem e objeto (sem acento). */
export function buscar(termo: string): Agente[] {
  const t = normalizar(termo);
  if (!t) return [...CATALOGO];
  return CATALOGO.filter((a) =>
    normalizar(`${a.numero} ${a.nome} ${a.funcao} ${a.linguagem} ${a.objeto} ${a.porta}`).includes(t),
  );
}

export interface Estatisticas {
  total: number;
  porLinguagem: Record<Linguagem, number>;
  portas: { primeira: number; ultima: number };
}

export function estatisticas(lista: Agente[] = CATALOGO): Estatisticas {
  const porLinguagem: Record<Linguagem, number> = { Go: 0, TypeScript: 0, Python: 0, Rust: 0 };
  for (const a of lista) porLinguagem[a.linguagem] += 1;
  return {
    total: lista.length,
    porLinguagem,
    portas: { primeira: portaDo(PRIMEIRO), ultima: portaDo(ULTIMO) },
  };
}

// ---- Simulação local da demo (rotulada como simulação, nunca conexão viva)
// Quadro fixo e determinístico: quem estaria aceso no painel de exemplo.
const DEGRADADOS = new Set([608, 617, 624]);
const OFFLINE = new Set([604, 611, 619, 626]);

export function statusSimulado(numero: number): StatusSimulado {
  agente(numero); // valida a faixa
  if (OFFLINE.has(numero)) return "offline";
  if (DEGRADADOS.has(numero)) return "degradado";
  return "online";
}

export interface LinhaPainel extends Agente {
  status: StatusSimulado;
  origem: "simulação local";
}

export function painelSimulado(): LinhaPainel[] {
  return CATALOGO.map((a) => ({ ...a, status: statusSimulado(a.numero), origem: "simulação local" as const }));
}

export function resumoStatus(linhas: Array<{ status: StatusSimulado }>): Record<StatusSimulado, number> {
  const resumo: Record<StatusSimulado, number> = { online: 0, degradado: 0, offline: 0 };
  for (const l of linhas) resumo[l.status] += 1;
  return resumo;
}

// ---- Validação da sonda real -------------------------------------------------
/**
 * Resolve o alvo da sonda. Só aceita números inteiros de 600 a 628 e
 * devolve sempre host 127.0.0.1 e porta NNN0. Qualquer tentativa de
 * indicar outro host é recusada aqui, antes de qualquer socket.
 */
export function alvoSonda(numero: unknown, hostPedido?: unknown): { numero: number; host: string; porta: number; caminho: string } {
  if (hostPedido !== undefined && hostPedido !== HOST_SONDA) {
    throw new ErroCentral(`sonda recusada: host ${JSON.stringify(hostPedido)} não é 127.0.0.1 — a Central só sonda a própria máquina`);
  }
  if (typeof numero !== "number" || !Number.isInteger(numero) || numero < PRIMEIRO || numero > ULTIMO) {
    throw new ErroCentral(`sonda recusada: ${JSON.stringify(numero)} não é um agente de 600 a 628`);
  }
  return { numero, host: HOST_SONDA, porta: portaDo(numero), caminho: "/api/health" };
}

export function validarNumerosSonda(entrada: unknown): number[] {
  if (entrada === undefined || entrada === null) return CATALOGO.map((a) => a.numero);
  if (!Array.isArray(entrada) || entrada.length === 0) {
    throw new ErroCentral("informe numeros como lista de agentes de 600 a 628 (ou omita para sondar todos)");
  }
  const numeros = entrada.map((n) => alvoSonda(n).numero);
  return [...new Set(numeros)].sort((a, b) => a - b);
}
