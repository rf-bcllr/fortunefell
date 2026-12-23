// Tecla clara: o desenho único de qualquer comando citado no jogo (placa, fala, aviso, legenda, menu).
// No texto, a tecla vem entre colchetes: 'Segure [Shift] para correr.'
window.FFTeclas = (() => {
  const MARK = /\[([^\[\]\n]{1,18})\]|\b(Shift|Esc)\b/g;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const html = text => { let out = '', at = 0; const s = String(text ?? '');
    for (const m of s.matchAll(MARK)) { out += esc(s.slice(at, m.index)) + `<kbd class="tecla">${esc(m[1] || m[2])}</kbd>`; at = m.index + m[0].length; }
    return out + esc(s.slice(at)); };
  return { html, por: (el, text) => { el.innerHTML = html(text); }, limpo: text => String(text ?? '').replace(/\[([^\[\]\n]{1,18})\]/g, '$1') };
})();
