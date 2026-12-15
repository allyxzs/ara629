// pagina.ts — a sala de controle de usina do ARA 629.
// Objeto único: parede de painel sinóptico de aço escovado com 29
// lâmpadas-piloto (600–628), diagrama de linhas ligando os barramentos
// por linguagem, medidores analógicos, plaqueta de latão do agente
// selecionado e a chave de sonda. HTML/CSS/JS inline, sem CDN.
// As lâmpadas nascem da SIMULAÇÃO LOCAL (rotulada); só viram estado
// real quando o operador gira a chave "sondar localhost".

export function paginaHtml(): string {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 629 · Central de Automações — sala de controle</title>
<style>
  :root{--aco:#1d262f;--aco2:#232f3a;--borda:#3d4c5a;--tinta:#e8eef4;--fraco:#93a5b5;
        --verde:#39d353;--ambar:#e8a13a;--cinza:#5a6672;--latao:#c9a45c;--vermelho:#d9534f}
  *{box-sizing:border-box}
  body{margin:0;background:#0c1116;color:var(--tinta);
       font-family:"Segoe UI",system-ui,sans-serif;padding:18px}
  .sala{max-width:1120px;margin:0 auto;background:linear-gradient(180deg,#222e39,#171f27);
        border:3px solid var(--borda);border-radius:16px;padding:20px 22px 16px;
        box-shadow:0 18px 50px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.08)}
  .topo{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;
        border-bottom:2px solid var(--borda);padding-bottom:12px}
  .placa{font-family:ui-monospace,Consolas,monospace;letter-spacing:.14em}
  .placa h1{margin:0;font-size:22px}
  .placa p{margin:4px 0 0;color:var(--fraco);font-size:12.5px;letter-spacing:.06em}
  .relogios{display:flex;gap:14px}
  .medidor{text-align:center}
  .medidor svg{display:block}
  .medidor span{font-family:ui-monospace,monospace;font-size:10.5px;color:var(--fraco);letter-spacing:.1em}
  .controles{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:16px 0 6px}
  .controles input[type=search]{flex:1;min-width:210px;background:#10161d;color:var(--tinta);
    border:1.5px solid var(--borda);border-radius:8px;padding:10px 12px;font-size:14px}
  .controles select{background:#10161d;color:var(--tinta);border:1.5px solid var(--borda);
    border-radius:8px;padding:10px;font-size:14px}
  .chave{background:linear-gradient(180deg,#8c2f2b,#6e2320);color:#fff;border:2px solid #4c1714;
    border-radius:10px;padding:10px 18px;font-weight:700;letter-spacing:.08em;cursor:pointer;
    box-shadow:0 4px 0 #4c1714}
  .chave:active{transform:translateY(3px);box-shadow:0 1px 0 #4c1714}
  .chave[disabled]{opacity:.55;cursor:wait}
  .aviso{font-family:ui-monospace,monospace;font-size:12px;color:var(--ambar);margin:8px 2px 0}
  .barramentos{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 4px;font-family:ui-monospace,monospace;font-size:11.5px}
  .barramento{border:1.5px solid var(--borda);border-radius:20px;padding:4px 12px;color:var(--fraco)}
  .barramento b{color:var(--tinta)}
  .painel{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:10px;margin-top:12px}
  .modulo{background:var(--aco2);border:1.5px solid var(--borda);border-radius:10px;padding:12px 8px 10px;
    text-align:center;cursor:pointer;position:relative}
  .modulo:hover{border-color:#5b7286}
  .modulo.selecionado{border-color:var(--latao);box-shadow:0 0 0 2px rgba(201,164,92,.35)}
  .modulo.oculto{display:none}
  .lampada{width:30px;height:30px;border-radius:50%;margin:0 auto 8px;border:3px solid #0c1116;
    background:var(--cinza)}
  .lampada.online{background:radial-gradient(circle at 35% 32%,#b6ffc4,var(--verde) 62%);
    box-shadow:0 0 16px rgba(57,211,83,.75)}
  .lampada.degradado{background:radial-gradient(circle at 35% 32%,#ffe2ae,var(--ambar) 62%);
    box-shadow:0 0 14px rgba(232,161,58,.7)}
  .lampada.offline{background:radial-gradient(circle at 35% 32%,#7d8a96,var(--cinza) 62%)}
  .num{font-family:ui-monospace,monospace;font-size:17px;font-weight:700}
  .nome{font-size:11.5px;color:var(--fraco);min-height:28px;line-height:1.25}
  .meta{font-family:ui-monospace,monospace;font-size:10px;color:#6e8296;margin-top:4px}
  .plaqueta{margin-top:16px;background:linear-gradient(180deg,#2b2417,#211b10);
    border:2px solid var(--latao);border-radius:10px;padding:14px 18px;color:#f0e2c4}
  .plaqueta h2{margin:0 0 4px;font-size:17px;font-family:ui-monospace,monospace;letter-spacing:.05em}
  .plaqueta p{margin:3px 0;font-size:13.5px;color:#d8c69a}
  .plaqueta code{color:#ffe9b8}
  .rodape{margin-top:14px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;
    font-family:ui-monospace,monospace;font-size:11.5px;color:var(--fraco)}
  @media(max-width:640px){.placa h1{font-size:17px}}
</style>
</head>
<body>
<main class="sala">
  <div class="topo">
    <div class="placa">
      <h1>ARA 629 · CENTRAL DE AUTOMAÇÕES</h1>
      <p>SALA DE CONTROLE DA FAMÍLIA 6XX — PAINEL SINÓPTICO 600–628 · SÓ NESTA MÁQUINA</p>
    </div>
    <div class="relogios" aria-label="medidores do painel">
      <div class="medidor"><svg width="86" height="56" viewBox="0 0 86 56"><path d="M6 50 A40 40 0 0 1 80 50" fill="none" stroke="#3d4c5a" stroke-width="5"/><line id="agulha-online" x1="43" y1="50" x2="43" y2="18" stroke="#39d353" stroke-width="3"/></svg><span id="rotulo-online">ONLINE —</span></div>
      <div class="medidor"><svg width="86" height="56" viewBox="0 0 86 56"><path d="M6 50 A40 40 0 0 1 80 50" fill="none" stroke="#3d4c5a" stroke-width="5"/><line id="agulha-offline" x1="43" y1="50" x2="43" y2="18" stroke="#d9534f" stroke-width="3"/></svg><span id="rotulo-offline">OFFLINE —</span></div>
    </div>
  </div>

  <div class="controles">
    <input type="search" id="busca" placeholder="Buscar no painel: ponte, sincronizador, rust, 614…" aria-label="Buscar agente">
    <select id="filtro-linguagem" aria-label="Filtrar por linguagem">
      <option value="">Todas as linguagens</option><option>Go</option>
      <option>TypeScript</option><option>Python</option><option>Rust</option>
    </select>
    <select id="filtro-status" aria-label="Filtrar por status">
      <option value="">Todos os status</option><option value="online">online</option>
      <option value="degradado">degradado</option><option value="offline">offline</option>
    </select>
    <button class="chave" id="sondar" type="button">⟳ SONDAR LOCALHOST</button>
  </div>
  <p class="aviso" id="aviso">Lâmpadas em SIMULAÇÃO LOCAL (demo offline) — gire a chave para sondar 127.0.0.1:NNN0 de verdade.</p>
  <div class="barramentos" id="barramentos"></div>
  <section class="painel" id="painel" aria-label="painel sinóptico com 29 lâmpadas"></section>
  <aside class="plaqueta" id="plaqueta">
    <h2>PLAQUETA DO OPERADOR</h2>
    <p>Clique numa lâmpada para ler a plaqueta do agente: função, linguagem, porta local e o objeto da interface dele.</p>
  </aside>
  <div class="rodape">
    <span id="contador">—</span>
    <span>sonda real só a pedido · só 127.0.0.1:NNN0/api/health · nenhum host externo</span>
  </div>
</main>
<script>
const painel=document.getElementById('painel');
const aviso=document.getElementById('aviso');
const plaqueta=document.getElementById('plaqueta');
let agentes=[]; let selecionado=null;

function agulha(id,frac){const a=Math.PI*(1-Math.max(0,Math.min(1,frac)));
  const l=document.getElementById(id);
  l.setAttribute('x2',(43+32*Math.cos(a)).toFixed(1));
  l.setAttribute('y2',(50-32*Math.sin(a)).toFixed(1));}

function desenhar(){
  const termo=document.getElementById('busca').value.trim().toLowerCase()
    .normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
  const ling=document.getElementById('filtro-linguagem').value;
  const st=document.getElementById('filtro-status').value;
  let visiveis=0;
  painel.innerHTML='';
  for(const a of agentes){
    const texto=(a.numero+' '+a.nome+' '+a.funcao+' '+a.linguagem+' '+a.objeto)
      .toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
    const mostra=(!termo||texto.includes(termo))&&(!ling||a.linguagem===ling)&&(!st||a.status===st);
    if(mostra)visiveis++;
    const div=document.createElement('div');
    div.className='modulo'+(mostra?'':' oculto')+(selecionado===a.numero?' selecionado':'');
    div.innerHTML='<div class="lampada '+a.status+'"></div><div class="num">'+a.numero+'</div>'+
      '<div class="nome">'+a.nome+'</div><div class="meta">'+a.linguagem+' · :'+a.porta+'<br>'+a.status+'</div>';
    div.title=a.nome+' — '+a.funcao;
    div.onclick=()=>{selecionado=a.numero;desenhar();
      plaqueta.innerHTML='<h2>'+a.numero+' · '+a.nome.toUpperCase()+'</h2>'+
      '<p>'+a.funcao+'.</p><p>Linguagem: <b>'+a.linguagem+'</b> · interface-objeto: '+a.objeto+
      '.</p><p>Endereço local: <code>127.0.0.1:'+a.porta+'</code> · status no painel: <b>'+a.status+
      '</b> ('+a.origem+')</p>';};
    painel.appendChild(div);
  }
  const on=agentes.filter(a=>a.status==='online').length;
  const deg=agentes.filter(a=>a.status==='degradado').length;
  const off=agentes.filter(a=>a.status==='offline').length;
  agulha('agulha-online',agentes.length?on/agentes.length:0);
  agulha('agulha-offline',agentes.length?off/agentes.length:0);
  document.getElementById('rotulo-online').textContent='ONLINE '+on;
  document.getElementById('rotulo-offline').textContent='OFFLINE '+off;
  document.getElementById('contador').textContent=
    visiveis+' de '+agentes.length+' módulos visíveis · '+on+' online · '+deg+' degradado · '+off+' offline';
}

async function carregar(){
  const r=await fetch('/api/demo'); const d=await r.json();
  agentes=d.painel;
  const b=document.getElementById('barramentos');
  b.innerHTML=Object.entries(d.porLinguagem).map(([k,v])=>
    '<span class="barramento">barramento <b>'+k+'</b> · '+v+' agentes</span>').join('');
  desenhar();
}
for(const id of ['busca','filtro-linguagem','filtro-status'])
  document.getElementById(id).addEventListener('input',desenhar);

document.getElementById('sondar').onclick=async(ev)=>{
  const botao=ev.currentTarget; botao.disabled=true;
  aviso.textContent='Sondando 127.0.0.1:6000–6280/api/health nesta máquina…';
  try{
    const r=await fetch('/api/sonda',{method:'POST',headers:{'content-type':'application/json'},body:'{}'});
    const d=await r.json();
    if(!r.ok)throw new Error(d.erro||'sonda recusada');
    const porNumero=new Map(d.resultados.map(x=>[x.numero,x]));
    for(const a of agentes){const s=porNumero.get(a.numero);
      if(s){a.status=s.status;a.origem='sonda local 127.0.0.1 — '+s.detalhe;}}
    aviso.textContent='Sonda local concluída: '+d.resumo.online+' online · '+d.resumo.offline+
      ' offline (porta fechada = agente desligado). Nada saiu desta máquina.';
    aviso.style.color='#39d353';
    desenhar();
  }catch(e){aviso.textContent='Sonda não concluída: '+e.message;}
  botao.disabled=false;
};
carregar();
</script>
</body>
</html>
`;
}
