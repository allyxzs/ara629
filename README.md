# ARA 629 · Central de Automações

![Demonstração da sala de controle: as 29 lâmpadas do painel sinóptico acendendo](assets/demo.gif)

<p align="center"><img src="assets/logo.svg" width="96" alt="Logo do ARA 629: painel sinóptico com lâmpadas-piloto"></p>

**A sala de controle da família 6xx.** O catálogo/hub dos agentes de
Automação & Integrações (600–628): um painel sinóptico de usina com
29 lâmpadas-piloto, medidores analógicos e plaqueta de latão — local,
privado, sem mandar nada para a nuvem.

A Central conhece cada agente da família: nome, função, linguagem
(ciclo Go → TypeScript → Python → Rust a partir do 600) e a porta
local `NNN0` dele. O painel nasce em **simulação local rotulada
como tal** (a demo é 100% offline e determinística); o estado real
só aparece quando você gira a chave **SONDAR LOCALHOST** — e a sonda
só fala com `127.0.0.1:NNN0/api/health`, nunca com host externo.

## O que ela faz

- **Catálogo completo 600–628** — 29 agentes, do 600 Orquestrador ao
  628 Sentinela Web, com função, linguagem, porta e a interface-objeto
  de cada um (mesa de manobra, rolodex, esteira de fábrica…).
- **Busca sem acento** por nome, função, linguagem, número ou objeto:
  `busca ponte` acha 602, 603, 618, 619 e 620; `busca sincronizador`
  acha 601 e 617; `busca rust` acha os 7 agentes Rust.
- **Estatísticas do painel** — Go 8 · TypeScript 7 · Python 7 ·
  Rust 7; portas de 6000 a 6280.
- **Quadro de lâmpadas da demo** — 22 online · 3 degradado
  (608, 617, 624) · 4 offline (604, 611, 619, 626), sempre rotulado
  como simulação local: nenhuma conexão é feita na demo.
- **Sonda real, só a pedido** — comando `sonda` ou botão na sala de
  controle: `GET http://127.0.0.1:NNN0/api/health` com timeout curto.
  Porta fechada vira "offline (agente desligado)", nunca erro fatal.
  Número fora de 600–628 ou host diferente de `127.0.0.1` é recusado
  antes de qualquer socket abrir.

![Print da sala de controle com as 29 lâmpadas do painel](assets/print.png)

![Gráfico do painel sinóptico gerado pelo próprio código](assets/grafico.svg)

## Como rodar

Requer Node.js 22+ (TypeScript com type stripping nativo, zero
dependências, sem build).

```sh
./bin/ara629 demo                 # demonstração offline (simulação local)
./bin/ara629 demo --json          # a mesma demo em JSON
./bin/ara629 catalogo             # catálogo 600–628 + estatísticas
./bin/ara629 catalogo --json      # catálogo em JSON (= exemplo/catalogo.json)
./bin/ara629 busca ponte          # busca por termo, sem acento
./bin/ara629 sonda                # sonda real dos 29 em 127.0.0.1:NNN0
./bin/ara629 sonda 600 605 628    # sonda só esses agentes
./bin/ara629 grafico              # imprime o SVG do painel (determinístico)
./bin/ara629 serve                # sala de controle em http://127.0.0.1:6290/
./bin/ara629 --version
./bin/ara629 --help
```

Saída real da demo (valores fixos, conferidos nos testes):

```text
Catálogo: 29 agentes (600–628), portas 6000–6280 (NNN0).
Por linguagem: Go 8 · TypeScript 7 · Python 7 · Rust 7.
Quadro de lâmpadas: 22 online · 3 degradado · 4 offline.
Origem do quadro: simulação local (demo offline, nenhuma conexão foi feita).
Busca "ponte" → 602, 603, 618, 619, 620 (5 agentes).
Busca "sincronizador" → 601, 617 (2 agentes).
```

## Interface web — a sala de controle

`./bin/ara629 serve` sobe a sala em **http://127.0.0.1:6290/** (só
localhost). É uma parede de painel sinóptico de aço escovado:

- **29 módulos com lâmpada-piloto** (600–628), cada um com número,
  nome, linguagem e porta; clique para ler a **plaqueta de latão**
  do agente (função, interface-objeto, endereço local, status).
- **Medidores analógicos** de online/offline com agulha, e os
  **barramentos por linguagem** (Go 8, TypeScript 7, Python 7, Rust 7).
- **Busca e filtros** por termo, linguagem e status, ao vivo.
- **Chave SONDAR LOCALHOST**: troca a simulação pelo estado real,
  sondando só `127.0.0.1:6000–6280/api/health` nesta máquina. O aviso
  no painel diz sempre de onde veio o quadro que você está vendo.

## API JSON (local)

| Rota | O que devolve |
| --- | --- |
| `GET /` | a sala de controle (HTML inline, sem CDN) |
| `GET /api/health` | `{ ok, agente, porta: 6290, catalogo: "600–628", total: 29 }` |
| `GET /api/catalogo` | catálogo completo + estatísticas (`?busca=ponte` filtra) |
| `GET /api/demo` | painel da demo, simulação local rotulada |
| `POST /api/sonda` | sonda real loopback: `{}` sonda todos, `{"numeros":[600,605]}` sonda só esses; host externo ou número fora de 600–628 → `400` |

## Testes

```sh
node --test tests/*.test.ts    # ou: make test
make check                     # testes + grafico/catalogo byte a byte
```

A suíte cobre o catálogo (29 agentes sem buraco, ciclo de linguagens,
portas NNN0), a busca sem acento, as estatísticas, a simulação
determinística, a recusa de sonda fora da faixa/host externo, a API
em porta efêmera e a CLI pelo `bin/ara629`. Demo e testes são 100%
offline: a única sonda exercitada é contra o próprio servidor de
teste em `127.0.0.1` e portas locais fechadas.

## Estrutura

```text
src/catalogo.ts   catálogo 600–628, busca, estatísticas, validação da sonda
src/sonda.ts      sonda real só loopback (timeout curto, offline sem erro)
src/demo.ts       demonstração determinística (simulação rotulada)
src/grafico.ts    assets/grafico.svg gerado pelo próprio código
src/pagina.ts     a sala de controle (HTML/CSS/JS inline)
src/servidor.ts   servidor 127.0.0.1:6290 e API JSON
src/main.ts       CLI demo/catalogo/busca/sonda/grafico/serve
exemplo/catalogo.json   saída de `catalogo --json`, conferida no CI
tools/make_assets.py    gera print.png e demo.gif (PIL)
```

## Privacidade

Tudo roda na sua máquina: sem nuvem, sem CDN, sem fonte externa, sem
dependências. A Central não guarda segredos nem dados de ninguém — o
catálogo é fixo e público dentro da família. A única rede que ela
conhece é o loopback, e só quando você pede a sonda.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
