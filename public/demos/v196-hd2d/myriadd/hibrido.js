// v190 nova: carrega as animações novas (soldado correndo, súditos andando) por cima do jogo da v190.
if (!['captura', 'mascara'].some(key => new URLSearchParams(location.search).has(key))) {
(() => {
  let enabled = true;
  let manifest = {}, current, images = new Map(), reserva = new Map(); const groveBox = new Map();
  const ok = i => i && i.complete && i.naturalWidth > 0;
  const layerPath = key => 'hib/' + key + '.png';

  const anchors = new Map();
  function refresh() {
    const next = new Map();
    function load(src) {
      if (!src || next.has(src)) return;
      const image = images.get(src) || reserva.get(src) || new Image();
      if (!image.src) image.src = src;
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
      load(entry.mid?.boat); load(entry.mid?.crowd?.src);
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
  // Na tela de título, com a rede livre, a arte dos outros mapas vai chegando em fila: ninguém entra numa sala incompleta.
  function adianta() {
    const fila = [];
    for (const [id, e] of Object.entries(manifest)) {
      if (!e || typeof e !== 'object' || Array.isArray(e)) continue;
      for (const s of [e.mapa, e.mid?.src, e.mid?.boat, e.mid?.crowd?.src, e.over?.src, e.near?.src, e.portao, e.fachada, e.bosque, e.rodaMoinho, ...(e.moveis || []).map(p => p.src), ...(e.camadas || []).map(layerPath), ...(e.entidades || []).map(n => 'hib/ent/' + id + '/' + n + '.png')]) if (s && !fila.includes(s)) fila.push(s);
    }
    const um = () => { const src = fila.shift(); if (!src) return; if (images.has(src) || reserva.has(src)) return um(); const i = new Image(); i.onload = i.onerror = um; i.src = src; reserva.set(src, i); };
    for (let k = 0; k < 3; k++) um();
  }

  // Uma troca durante o fetch deve usar o último mapa visitado.
  fetch('hib/manifesto.json?v=196f')
    .then(response => response.ok ? response.json() : {})
    .catch(() => ({}))
    .then(data => { manifest = data; refresh(); retratos(); if (document.readyState === 'complete') setTimeout(adianta, 500); else addEventListener('load', () => setTimeout(adianta, 500), { once: true }); });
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
    drawMid(x, map, c, tick = 0) {
      if (!HIB.on) return; const m = manifest[map.id]?.mid; const img = image(m?.src); if (!img) return;
      const w = img.naturalWidth / 2, h = img.naturalHeight / 2;
      const y = Math.round(m.ground - h - c.y);
      let o = -((c.x * m.par) % w); if (o > 0) o -= w;
      x.save(); x.filter = 'none'; x.imageSmoothingEnabled = false; x.globalAlpha = m.alpha ?? 1;
      // Codixel: 6 × 4 quadros. Substitui o trecho do navio sem duplicar o mastro.
      const boat = tick && m.boat && image(m.boat);
      const frame = Math.floor(tick / 9) % 24;
      for (let px = o; px < 400; px += w) {
        const left = Math.round(px);
        if (!boat || left + 290 <= 0 || left + 120 >= 400) {
          x.drawImage(img, left, y, w, h);
          if (m.crowd) this.drawCrowd(x, m.crowd, left, y, tick);
          continue;
        }
        x.drawImage(img, 0, 0, 240, 304, left, y, 120, h);
        x.drawImage(boat, frame % 6 * 340, Math.floor(frame / 6) * 304, 340, 304, left + 120, y, 170, h);
        x.drawImage(img, 580, 0, img.naturalWidth - 580, 304, left + 290, y, w - 290, h);
      }
      x.restore();
    },
    /* Público da arquibancada: folha com uma pessoa por coluna; linha 0 de olhos abertos, linha 1 de olhos fechados.
       A respiração sobe o tronco meio pixel por vez a partir da cintura; pernas e assento ficam parados. Cada um tem o seu ritmo. */
    drawCrowd(x, p, left, top, tick) {
      const sheet = image(p.src); if (!sheet) return; const [cw, ch] = p.cell;
      for (const [col, sx, sy, waist, nose] of p.seats) {
        const X = left + sx / 2, Y = top + sy / 2; if (X + cw / 2 < 0 || X > 400) continue;
        const slow = nose ? 260 : 150 + (col * 37) % 60, ph = ((tick + col * 53) % slow) / slow;
        const breath = tick ? Math.round((1 - Math.cos(ph * Math.PI * 2)) * (nose ? 1 : .6)) : 0;  // em meio pixel lógico
        const wink = tick ? (tick + col * 97) % (230 + (col * 71) % 190) : 99, shut = nose || wink < 9 || (col % 3 === 0 && wink > 16 && wink < 24);
        const v = shut ? ch : 0, u = col * cw;
        x.drawImage(sheet, u, v + waist, cw, ch - waist, X, Y + waist / 2, cw / 2, (ch - waist) / 2);
        if (breath) x.drawImage(sheet, u, v + waist - 1, cw, 1, X, Y + (waist - breath) / 2, cw / 2, breath / 2);
        x.drawImage(sheet, u, v, cw, waist, X, Y - breath / 2, cw / 2, waist / 2);
        if (nose) this.drawSnore(x, X + nose[0] / 2, Y + (nose[1] - breath) / 2, ph, tick);
      }
    },
    // bolha do ronco: incha quando o ar sai, encolhe quando entra e, de vez em quando, estoura
    drawSnore(x, X, Y, ph, tick) {
      const out = Math.max(0, Math.sin((ph - .5) * Math.PI)), cycle = Math.floor(tick / 260) % 3, pop = cycle === 2 && ph > .93;
      const r = tick ? Math.round((1 + (ph < .5 ? 1 - ph * 2 : out) * 1.7) * 2) / 2 : 2, px = (a, b, c) => { x.fillStyle = c; x.fillRect(Math.round((X + a) * 2) / 2, Math.round((Y + b) * 2) / 2, .5, .5); };
      if (pop) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, d = 3 + (ph - .93) * 40; px(3 + Math.cos(a) * d, 2.5 + Math.sin(a) * d, '#dff4ff'); px(3.5 + Math.cos(a) * d, 2.5 + Math.sin(a) * d, '#8fc6e6'); } return; }
      const cx = r * .8, cy = r * .75;
      for (let b = -r; b <= r; b += .5) for (let a = -r; a <= r; a += .5) {
        const d = Math.hypot(a, b); if (d > r) continue;
        if (d > r - .75) px(cx + a, cy + b, a + b > 0 ? '#5f9fc9' : '#c9ebfb');
        else if (Math.hypot(a + r * .4, b + r * .4) < r * .24) px(cx + a, cy + b, '#ffffff');
        else px(cx + a, cy + b, 'rgba(168,220,245,.42)');
      }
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
      ctx.save(); ctx.imageSmoothingEnabled = false;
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
    ['Myriadd', B, [], [['out','Arredores do Palácio','castle'],['castle','Corte das Nuvens','throne'],['garden','Jardins Suspensos','west'],['terr','Terraços de Nuvens','door'],['mir','Torre Branca','up'],
      ['vault','Cofre Real','door'],['workshop','Oficina','door'],['royal_kitchen','Cozinha Real','door'],['royal_bed','Aposentos Reais','door'],['chancery_room','Chancelaria','door'],['irlyn_room','Quarto de Írlyn','door']]],
    ['Gileád', GIL, [], [['gh','Mnemona','bridge'],['gc','Corte','door'],['oracle_tower','Torre do Oráculo','door'],['ga','Os Arquivos de Mnemona','door'],['gm','Campo dos Monumentos','hub'],['gd','Santuário da Fortuna Atemporal','hub']]],
    ['Iomadh', IOM, ['tempo'], [['ih','Cidade','bridge'],['ic','Sala do Conselho','door'],['im','As Matas Altas','hub'],['id','Santuário da Fortuna Desvelada','hub'],['highwoods_river','Rio','entrance']]],
    ['Éhrein', EHR, ['tempo','perc'], [['eh','Vila','bridge'],['ec','Corte','door'],['em','Charnecas','hub'],['ed','Santuário da Fortuna Irrestrita','hub'],['witchclearing','Clareira','door'],['witchhut','Cabana','door'],['bean_cloud','Nuvem','base']]],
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
  // v190 nova: as animações novas são as únicas; sem menu de teste nem troca.
})();
}
