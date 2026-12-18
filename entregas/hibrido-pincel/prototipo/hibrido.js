// Protótipo híbrido: fundos em guache (HD) sobre o jogo da v190. Menu de teste por reino e comparação original/pintado.
if (!['captura', 'mascara'].some(key => new URLSearchParams(location.search).has(key))) {
(() => {
  const FILES = ['castle_bg0','ec_bg0','eh_bg0','eh_bg1','eh_bg2','gc_bg0','gh_bg0','gh_bg1','gh_bg2','ic_bg0','ih_bg0','ih_bg1','ih_bg3',
    'myriadd_cloud_bank','myriadd_cloud_wisps','myriadd_garden_view','myriadd_grounds_view','myriadd_terrace_view'];
  const OMIT = { ih_bg2: true }; // reprovado pelo Rafa; a camada sai do paralaxe pintado
  const img = {};
  for (const f of FILES) { const i = new Image(); i.src = 'hib/' + f + '.png'; img[f] = i; }
  const ok = i => i && i.complete && i.naturalWidth > 0;
  const spr = {}, maps = {};
  const MIDS = { eh: { src: 'hib/mid/eh.png', par: 0.72, ground: 214 }, gh: { src: 'hib/mid/gh.png', par: 0.72, ground: 212 } };
  const OVERS = { eh: { src: 'hib/over/castelo_eh.png', x: 1733, y: -59 }, gh: { src: 'hib/over/castelo_gh.png', x: 1896, y: -64 } };
  for (const k in OVERS) { const i = new Image(); i.src = OVERS[k].src; OVERS[k].img = i; }
  const NEARS = { gh: { src: 'hib/near/baixa_gh.png', par: 1.15, top: 202 } };
  for (const k in NEARS) { const i = new Image(); i.src = NEARS[k].src; NEARS[k].img = i; }
  for (const k in MIDS) { const i = new Image(); i.src = MIDS[k].src; MIDS[k].img = i; }
  for (const f of ['eh','gh','garden','castle']) { const i = new Image(); i.src = 'hib/mapas/' + f + '.png'; maps[f] = i; }
  for (const f of ['idhri_idle8_2x','ameias_eh','portao_gh','portao_eh','portao_garden','fachada_myriadd','portao_castle']) { const i = new Image(); i.src = 'hib/spr/' + f + '.png'; spr[f] = i; }
  const HIB = window.HIB = {
    on: !/[?&]original\b/.test(location.search),
    // camada intermediária (ruas de fundo): parallax horizontal, presa ao chão na vertical
    drawMid(x, map, c) {
      if (!HIB.on) return; const m = MIDS[map.id]; if (!m || !ok(m.img)) return;
      const w = m.img.naturalWidth / 2, h = m.img.naturalHeight / 2;
      const y = Math.round(m.ground - h - c.y);
      let o = -((c.x * m.par) % w); if (o > 0) o -= w;
      x.save(); x.filter = 'none'; x.imageSmoothingEnabled = true; x.globalAlpha = m.alpha ?? 1;
      for (let px = o; px < 400; px += w) x.drawImage(m.img, Math.round(px), y, w, h);
      x.restore();
    },
    // peça redesenhada por cima do mapa (castelos maiores), em coordenadas de mundo 2x
    drawOver(x, map, c) {
      if (!HIB.on) return; const o = OVERS[map.id]; if (!o || !ok(o.img)) return;
      x.save(); x.filter = 'none'; x.imageSmoothingEnabled = true;
      x.drawImage(o.img, Math.round(o.x / 2 - c.x), Math.round(o.y / 2 - c.y), o.img.naturalWidth / 2, o.img.naturalHeight / 2);
      x.restore();
    },
    // primeiro plano pintado em faixa contínua (ctx já em escala 2, coordenadas de tela)
    drawNear(ctx, map, cam) {
      if (!HIB.on) return false; const n = NEARS[map.id]; if (!n || !ok(n.img)) return false;
      const w = n.img.naturalWidth / 2, h = n.img.naturalHeight / 2;
      const y = Math.round(n.top - cam.y), camMax = Math.max(1, map.w * 16 - 400);
      ctx.save(); ctx.imageSmoothingEnabled = true;
      if (w >= 400 + camMax * 0.9) {           // faixa única que cobre o mapa: sem repetição
        const par = Math.min(n.par, (w - 400) / camMax);
        ctx.drawImage(n.img, -Math.round(Math.min(cam.x, camMax) * par), y, w, h);
      } else {
        let o = -((cam.x * n.par) % w); if (o > 0) o -= w;
        for (let x = o; x < 400; x += w) ctx.drawImage(n.img, Math.round(x), y, w, h);
      }
      ctx.restore(); return true;
    },
    map(id) { if (!HIB.on) return null; const i = maps[id]; return ok(i) ? i : null; },
    sprite(key) { return ok(spr[key]) ? spr[key] : null; },
    get(key) { return HIB.on && ok(img[key]) ? img[key] : null; },
    layer(mapId, i) {
      if (!HIB.on) return null;
      const k = mapId + '_bg' + i;
      if (OMIT[k]) return false;
      return ok(img[k]) ? img[k] : null;
    }
  };
  const B = { audienceDone: 1, hasBow: 1 };
  const GIL = { ...B, mirante: 1, auth_gilead: 1 };
  const IOM = { ...B, mirante: 1, auth_iomadh: 1 };
  const EHR = { ...B, mirante: 1, auth_gilead: 1, auth_iomadh: 1, credential_gilead: 1, credential_iomadh: 1, g_won: 1, i_won: 1, cut_gilead: 1, crossed: 1, auth_ehrein: 1 };
  const REINOS = [
    ['Myriadd', B, [], [['out','Exterior do Palácio','castle'],['castle','Salão do Trono','throne'],['garden','Jardins','west'],['terr','Terraços de Nuvem','door'],
      ['vault','Cofre','door'],['workshop','Oficina','door'],['royal_kitchen','Cozinha Real','door'],['royal_bed','Quarto Real','door'],['chancery_room','Chancelaria','door'],['irlyn_room','Quarto de Írlyn','door']]],
    ['Gileád', GIL, [], [['gh','Capital','bridge'],['gc','Corte','door'],['oracle_tower','Torre do Oráculo','door']]],
    ['Iomadh', IOM, ['tempo'], [['ih','Cidade','bridge'],['ic','Sala do Conselho','door']]],
    ['Éhrein', EHR, ['tempo','perc'], [['eh','Vila','bridge'],['ec','Corte','door']]],
  ];
  function go(flags, rings, id, spawn) {
    const F = window.__ff; if (!F) return;
    if (F.Menu) { F.Menu.onClose = null; F.Menu.close(); }
    F.warp(flags, rings, id, spawn);
    menu.hidden = true;
  }
  const css = document.createElement('style');
  css.textContent = `
  #hibMenu{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:#120c1cd9;font-family:'Alegreya',serif;color:#f3e3c3}
  #hibMenu[hidden]{display:none}
  #hibMenu .box{width:min(860px,92vw);max-height:88vh;overflow:auto;padding:28px 32px;background:#1d1429;border-radius:14px;box-shadow:0 18px 60px #0009}
  #hibMenu h1{font-family:'Alegreya SC',serif;font-weight:500;font-size:26px;margin:0 0 4px}
  #hibMenu p{margin:0 0 20px;opacity:.75;font-size:16px}
  #hibMenu .reinos{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:24px}
  #hibMenu h2{font-family:'Alegreya SC',serif;font-weight:500;font-size:18px;margin:0 0 8px;color:#e8b86a}
  #hibMenu button{display:block;width:100%;text-align:left;font:inherit;font-size:16px;color:inherit;background:#2a1f3a;border:0;border-radius:8px;padding:9px 12px;margin:0 0 6px;cursor:pointer;transition:background-color .15s,scale .15s}
  #hibMenu button:hover,#hibMenu button:focus-visible{background:#3d2d52}
  #hibMenu button:active{scale:.96}
  #hibBar{position:fixed;right:12px;top:12px;z-index:9998;display:flex;gap:8px;font-family:'Alegreya SC',serif}
  #hibBar button{font:inherit;font-size:15px;color:#f3e3c3;background:#1d1429e6;border:0;border-radius:8px;padding:8px 12px;cursor:pointer}
  #hibBar button[aria-pressed=true]{background:#6b4a22}`;
  document.head.appendChild(css);
  const menu = document.createElement('div'); menu.id = 'hibMenu';
  menu.innerHTML = `<div class="box" role="dialog" aria-label="Mapas de teste"><h1>Fortune Fell · protótipo híbrido</h1>
    <p>Fundos em guache, personagens em pixel art. Escolha um mapa. <b>M</b> abre este menu; <b>V</b> alterna entre o fundo pintado e o original.</p>
    <div class="reinos"></div></div>`;
  const grid = menu.querySelector('.reinos');
  for (const [nome, flags, rings, mapas] of REINOS) {
    const col = document.createElement('div'); col.innerHTML = `<h2>${nome}</h2>`;
    for (const [id, rot, spawn] of mapas) {
      const b = document.createElement('button'); b.textContent = rot;
      b.onclick = () => go(flags, rings, id, spawn); col.appendChild(b);
    }
    grid.appendChild(col);
  }
  const bar = document.createElement('div'); bar.id = 'hibBar';
  bar.innerHTML = `<button id="hibMapas">Mapas (M)</button><button id="hibTroca" aria-pressed="true">Pintado (V)</button>`;
  function sync() { const t = bar.querySelector('#hibTroca'); t.textContent = (HIB.on ? 'Pintado' : 'Original') + ' (V)'; t.setAttribute('aria-pressed', HIB.on); }
  function troca() { HIB.on = !HIB.on; sync(); }
  addEventListener('DOMContentLoaded', () => {
    document.body.append(menu, bar);
    bar.querySelector('#hibMapas').onclick = () => { menu.hidden = !menu.hidden; };
    bar.querySelector('#hibTroca').onclick = troca; sync();
  });
  addEventListener('keydown', e => {
    if (e.key === 'm' || e.key === 'M') { menu.hidden = !menu.hidden; e.stopPropagation(); }
    else if (e.key === 'v' || e.key === 'V') { troca(); e.stopPropagation(); }
    else if (e.key === 'Escape' && !menu.hidden) { menu.hidden = true; e.stopPropagation(); }
  }, true);
})();
}
