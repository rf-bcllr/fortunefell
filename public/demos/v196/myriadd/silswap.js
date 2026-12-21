// Troca as silhuetas de primeiro plano da v193 pelas versões em pixel art (pasta pixel/).
// Cada peça antiga é reconhecida pelo recorte (alfa) e trocada pela nova do mesmo nome.
// Vegetação (árvores dos bosques e juncos) balança em 12 quadros, em pixels inteiros:
// a copa desliza 0–2 px conforme a altura, o tronco e a base ficam parados.
(() => {
  const N = 24, table = new Map(), seen = new WeakMap(), fresh = new Map(), frames = new Map();
  const VEG = /^(im|ih|id|witchclearing)-|^highwoods_river-(03|05|07|09|11)$/;
  const sig = (src, w, h) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0);
    const d = g.getImageData(0, 0, w, h).data; let s = w + 'x' + h + ':';
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = Math.floor((i + .5) * w / N), y = Math.floor((j + .5) * h / N);
      s += d[(y * w + x) * 4 + 3] > 127 ? '1' : '0';
    }
    return s;
  };
  const load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
  // 12 quadros: cada linha acima do ponto fixo desloca round(A * peso * sen). Peso 0 na base, 1 no topo.
  const sway = (img, tuft) => {
    const w = img.width, h = img.height, out = [];
    const fix = tuft ? h : Math.round(h * .62), A = tuft ? 1 : 2;
    for (let k = 0; k < 12; k++) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
      const s = Math.sin(k / 12 * Math.PI * 2);
      for (let y = 0; y < h; y++) {
        const wgt = Math.max(0, (fix - y) / fix), dx = Math.round(A * wgt * wgt * s);
        g.drawImage(img, 0, y, w, 1, dx, y, w, 1);
      }
      out.push(c);
    }
    return out;
  };
  const pick = name => {
    const fr = frames.get(name); if (!fr) return fresh.get(name);
    let ph = 0; for (const ch of name) ph = (ph * 31 + ch.charCodeAt(0)) % 12;
    const t = (window.__ff && __ff.G && __ff.G.tick) || 0;
    return fr[(Math.floor(t / 11) + ph) % 12];
  };
  window.SILF = img => {
    if (!img || !window.SILREADY) return img;
    let name = seen.get(img);
    if (name === undefined) {
      name = null; const w = img.width, h = img.height;
      if (w && h) { const n = table.get(sig(img, w, h)); if (n && fresh.get(n)) name = n; }
      seen.set(img, name);
    }
    return name ? pick(name) : img;
  };
  window.SILPIECE = name => (window.SILREADY && fresh.get(name)) ? pick(name) : null;
  // tabela.json: assinatura do recorte antigo -> nome da peça nova (gerada a partir de pecas/).
  window.SILINIT = async (base = 'sil/') => {
    const tab = await (await fetch(base + 'tabela.json')).json();
    await Promise.all(Object.entries(tab).map(async ([s, name]) => {
      const nova = await load(base + 'pixel/' + name + '.png'); if (!nova) return;
      table.set(s, name); fresh.set(name, nova);
      if (VEG.test(name)) frames.set(name, sway(nova, name.startsWith('highwoods')));
    }));
    window.SILREADY = true; return { pecas: fresh.size, animadas: frames.size };
  };
  window.SILTABLE = async (base = '/sil/') => {
    const list = await (await fetch(base + 'pecas/_lista.json')).json(), out = {};
    for (const p of list) { const v = await load(base + 'pecas/' + p.name + '.png'); if (v) out[sig(v, v.width, v.height)] = p.name; }
    return out;
  };
  if (!location.search.includes('sil=1')) window.SILINIT().catch(e => console.warn('silhuetas', e));
})();
