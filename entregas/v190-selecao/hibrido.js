// Protótipo híbrido: fundos em guache (HD) sobre o jogo da v190. Menu de teste por reino e comparação original/pintado.
if (!['captura', 'mascara'].some(key => new URLSearchParams(location.search).has(key))) {
(() => {
  let enabled = !/[?&]original\b/.test(location.search);
  let manifest = {}, current, images = new Map(); const groveBox = new Map();
  const ok = i => i && i.complete && i.naturalWidth > 0;
  const layerPath = key => 'hib/' + key + '.png';

  const anchors = new Map();
  function refresh() {
    const next = new Map();
    function load(src) {
      if (!src || next.has(src)) return;
      const image = images.get(src) || new Image();
      if (!images.has(src)) image.src = src;
      next.set(src, image);
    }
    function preload(entry, id) {
      if (!entry) return;
      for (const name of entry.entidades || []) {
        const path = 'hib/ent/' + id + '/' + name;
        load(path + '.png');
        if (!anchors.has(path)) {
          anchors.set(path, null);
          fetch(path + '.json').then(r => r.ok ? r.json() : null).then(data => {
            const a = data?.ancora;
            if (Array.isArray(a) && a.length === 2 && a.every(Number.isFinite)) anchors.set(path, a);
          }).catch(() => anchors.delete(path));
        }
      }
      load(entry.mapa);
      for (const part of entry.moveis || []) load(part.src);
      load(entry.portao);
      load(entry.fachada);
      for (const piece of [entry.mid, entry.over, entry.near]) load(piece?.src); load(entry.bosque); load(entry.rodaMoinho);
      for (const key of entry.camadas || []) load(layerPath(key));
      for (const src of Object.values(entry.sprites || {})) load(src);
    }
    if (enabled && current) {
      preload(manifest[current.id], current.id);
      for (const e of current.ents || []) {
        if (e.type === 'door') preload(manifest[e.to], e.to);
      }
      preload(manifest._comum);
    }
    images = next;
  }

  // Uma troca durante o fetch deve usar o último mapa visitado.
  fetch('hib/manifesto.json?v=sel02')
    .then(response => response.ok ? response.json() : {})
    .catch(() => ({}))
    .then(data => { manifest = data; refresh(); retratos(); });
  // Retratos em pincel: hib/retratos/<chave>.png substitui o retrato pixel (e a variante _up) enquanto o pintado estiver ligado.
  const painted = new Map();
  function retratos() {
    for (const key of manifest._retratos || []) {
      if (painted.has(key)) continue;
      const img = new Image(); img.src = 'hib/retratos/' + key + '.png?v=' + (manifest._retratosVersao || 1); painted.set(key, img);
    }
    const Art = window.__ff?.Art; if (!Art) { setTimeout(retratos, 200); return; } if (Art._hibRetratos) return; Art._hibRetratos = true;
    const get = Art.get.bind(Art);
    Art.get = name => {
      if (enabled && typeof name === 'string') {
        const img = painted.get(name.endsWith('_up') ? name.slice(0, -3) : name);
        if (img?.complete && img.naturalWidth > 0) return img;
      }
      return get(name);
    };
  }

  function image(src) {
    const i = images.get(src);
    return HIB.on && ok(i) ? i : null;
  }
  const HIB = window.HIB = {
    get on() { return enabled; },
    enter(map) { current = map; refresh(); },
    drawEntity(ctx, e, cam, state = '') {
      if (!enabled || !manifest[current?.id]?.entidades) return false;
      const path = 'hib/ent/' + current.id + '/' + e.type + '@' + e.x + ',' + e.y + state;
      const anchor = anchors.get(path), piece = image(path + '.png');
      if (!anchor || !piece) return false;
      const x = e.type === 'gardenTimeCloud' ? e.cx : e.x;
      const y = e.type === 'gardenStoneLift' ? e.py : e.y;
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(piece, x - anchor[0]/2 - cam.x, y - anchor[1]/2 - cam.y,
                    piece.naturalWidth/2, piece.naturalHeight/2);
      ctx.restore();
      return true;
    },
    // camada intermediária (ruas de fundo): parallax horizontal, presa ao chão na vertical
    drawMid(x, map, c) {
      if (!HIB.on) return; const m = manifest[map.id]?.mid; const img = image(m?.src); if (!img) return;
      const w = img.naturalWidth / 2, h = img.naturalHeight / 2;
      const y = Math.round(m.ground - h - c.y);
      let o = -((c.x * m.par) % w); if (o > 0) o -= w;
      x.save(); x.filter = 'none'; x.imageSmoothingEnabled = true; x.globalAlpha = m.alpha ?? 1;
      for (let px = o; px < 400; px += w) x.drawImage(img, Math.round(px), y, w, h);
      x.restore();
    },
    // peça redesenhada por cima do mapa (castelos maiores), em coordenadas de mundo 2x
    drawOver(x, map, c) {
      if (!HIB.on) return; const o = manifest[map.id]?.over; const img = image(o?.src); if (!img) return;
      x.save(); x.filter = 'none'; x.imageSmoothingEnabled = true;
      x.drawImage(img, Math.round(o.x / 2 - c.x), Math.round(o.y / 2 - c.y), img.naturalWidth / 2, img.naturalHeight / 2);
      x.restore();
    },
    // primeiro plano pintado em faixa contínua (ctx já em escala 2, coordenadas de tela)
    drawNear(ctx, map, cam) {
      if (!HIB.on) return false; const n = manifest[map.id]?.near; const img = image(n?.src); if (!img) return false;
      const w = img.naturalWidth / 2, h = img.naturalHeight / 2;
      const y = Math.round(n.top - cam.y), camMax = Math.max(1, map.w * 16 - 400);
      ctx.save(); ctx.imageSmoothingEnabled = true;
      if (w >= 400 + camMax * 0.9) {           // faixa única que cobre o mapa: sem repetição
        const par = Math.min(n.par, (w - 400) / camMax);
        ctx.drawImage(img, -Math.round(Math.min(cam.x, camMax) * par), y, w, h);
      } else {
        let o = -((cam.x * n.par) % w); if (o > 0) o -= w;
        for (let x = o; x < 400; x += w) ctx.drawImage(img, Math.round(x), y, w, h);
      }
      ctx.restore(); return true;
    },
    // bosque pintado no lugar do bosque escuro da v190: a peça é recortada pelo alfa uma vez e apoiada na mesma base
    // peça avulsa do mapa atual (ex.: roda d'água, capim do rio)
    peca(key) { if (!HIB.on) return null; return image(manifest[current?.id]?.[key]); },
    grove(id) {
      if (!HIB.on) return null; const src = manifest[id]?.bosque; const img = image(src); if (!img) return null;
      if (!groveBox.has(src)) {
        const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
        const g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data;
        let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 24) {
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        groveBox.set(src, x1 < 0 ? null : [x0, y0, x1 - x0 + 1, y1 - y0 + 1]);
      }
      const box = groveBox.get(src); return box ? { img, box } : null;
    },
    drawRoom(ctx, map, cam) {
      const entry = manifest[map.id], base = image(entry?.mapa);
      if (!base) return;
      const parts = entry.moveis || [];
      if (parts.some(p => !image(p.src))) return;
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(base, -cam.x, -cam.y, base.width / 2, base.height / 2);
      for (const p of parts) {
        const img = image(p.src);
        ctx.drawImage(img, p.x / 2 - cam.x, p.y / 2 - cam.y, img.width / 2, img.height / 2);
      }
      ctx.restore();
    },
    map(id) { return image(manifest[id]?.mapa); },
    temNear(id) { return HIB.on && !!image(manifest[id]?.near?.src); },
    mapInset(id) { return manifest[id]?.margemSuperior2x ?? 0; },
    sprite(key) {
      const entry = manifest[current?.id];
      return image(entry?.sprites?.[key] ?? manifest._comum?.sprites?.[key]);
    },
    portao() { return image(manifest[current?.id]?.portao); },
    fachada() { return image(manifest[current?.id]?.fachada); },
    get(key) {
      return manifest[current?.id]?.camadas?.includes(key) ? image(layerPath(key)) : null;
    },
    layer(mapId, i) {
      if (!HIB.on) return null;
      const key = mapId + '_bg' + i;
      if (manifest[mapId]?.omitir?.includes(key)) return false;
      return HIB.get(key);
    }
  };
  const B = { audienceDone: 1, hasBow: 1 };
  const GIL = { ...B, mirante: 1, auth_gilead: 1 };
  const IOM = { ...B, mirante: 1, auth_iomadh: 1 };
  const EHR = { ...B, mirante: 1, auth_gilead: 1, auth_iomadh: 1, credential_gilead: 1, credential_iomadh: 1, g_won: 1, i_won: 1, cut_gilead: 1, crossed: 1, auth_ehrein: 1 };
  const REINOS = [
    ['Myriadd', B, [], [['out','Exterior do Palácio','castle'],['castle','Salão do Trono','throne'],['garden','Jardins','west'],['terr','Terraços de Nuvem','door'],['mir','Mirante','up'],
      ['vault','Cofre','door'],['workshop','Oficina','door'],['royal_kitchen','Cozinha Real','door'],['royal_bed','Quarto Real','door'],['chancery_room','Chancelaria','door'],['irlyn_room','Quarto de Írlyn','door']]],
    ['Gileád', GIL, [], [['gh','Capital','bridge'],['gc','Corte','door'],['oracle_tower','Torre do Oráculo','door'],['ga','Os Arquivos Reais','door'],['gm','Campo dos Monumentos','hub'],['gd','Santuário da Fortuna Atemporal','hub']]],
    ['Iomadh', IOM, ['tempo'], [['ih','Cidade','bridge'],['ic','Sala do Conselho','door'],['im','As Matas Altas','hub'],['id','Santuário da Fortuna Desvelada','hub'],['highwoods_river','Rio','entrance']]],
    ['Éhrein', EHR, ['tempo','perc'], [['eh','Vila','bridge'],['ec','Corte','door'],['em','Charneca','hub'],['ed','Santuário da Fortuna Irrestrita','hub'],['witchclearing','Clareira','door'],['witchhut','Cabana','door'],['bean_cloud','Nuvem','base']]],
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
  menu.innerHTML = `<div class="box" role="dialog" aria-label="Mapas de teste"><h1>Fortune Fell · v190 + seleção</h1>
    <p>A v190 com as peças aprovadas. Escolha um mapa. <b>M</b> abre este menu; <b>V</b> liga e desliga as peças novas para comparar com a v190 pura.</p>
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
  function sync() { const t = bar.querySelector('#hibTroca'); t.textContent = (enabled ? 'Peças novas' : 'v190 pura') + ' (V)'; t.setAttribute('aria-pressed', enabled); }
  function troca() { enabled = !enabled; refresh(); sync(); }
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
