# Changelog

## 1.0.0 — 2026-12-15

- Lançamento do ARA 629 Central de Automações, hub da família 6xx
  (Automação & Integrações): catálogo completo dos agentes 600–628
  com nome, função, linguagem do ciclo Go/TypeScript/Python/Rust e
  porta local NNN0.
- Sala de controle de usina em `127.0.0.1:6290`: painel sinóptico
  com 29 lâmpadas-piloto, medidores analógicos, barramentos por
  linguagem, busca/filtros e plaqueta do operador.
- Demo e testes 100% offline e determinísticos; o quadro de
  lâmpadas da demo é simulação local rotulada como tal.
- Sonda real somente a pedido do usuário (comando `sonda` ou
  `POST /api/sonda`), somente `127.0.0.1:NNN0/api/health` para
  agentes de 600 a 628 — host externo é recusado antes de qualquer
  socket, e porta fechada responde "offline" sem erro fatal.
- CLI `demo`/`catalogo`/`busca`/`sonda`/`grafico`/`serve`,
  `grafico.svg` determinístico gerado pelo próprio código e API
  JSON local (`/api/health`, `/api/catalogo`, `/api/demo`,
  `/api/sonda`).
