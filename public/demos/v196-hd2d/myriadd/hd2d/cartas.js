// Mão de cartas: apresentação das escolhas de diálogo. Textos, ordem, atalhos e lógica continuam em jogo-v190.js.
(function mao() {
  const ff = window.__ff, stage = document.getElementById('stage'), dlg = document.getElementById('dlg');
  // Espera o jogo terminar de montar o diálogo (as camadas de arte substituem showChoices durante o carregamento).
  if (!ff?.Dlg || !stage || !dlg || !document.querySelector('#boot.done, #menu.onTitle')) { requestAnimationFrame(mao); return; }
  const { Dlg, G } = ff, box = document.getElementById('dlgChoices');
  const QUESTION = /pergunta|question/i, FACE = 30, GROUND = 225;

  const banner = document.createElement('div');
  banner.className = 'mao-pergunta';
  banner.setAttribute('aria-hidden', 'true'); // o leitor de tela já recebe nome e fala pelos elementos originais
  banner.innerHTML = '<b></b><span></span>';
  box.before(banner);

  // Rosto de quem fala (ou de Idhrí) embaixo da mão? Então ela sobe para o alto da tela.
  function place() {
    const height = stage.clientHeight, hand = (dlg.offsetHeight + banner.offsetHeight) / height * GROUND + 10;
    const faces = [G.player, G.ents.find(e => e.id === Dlg.who)].filter(Boolean)
      .map(e => e.y - G.cam.y - FACE).filter(y => y > 0 && y < GROUND);
    dlg.classList.toggle('mao-alta', !G.paint && faces.some(y => y > GROUND - hand));
    center();
  }

  // Com quem ou com o quê é a conversa. Sem alvo claro (ou numa ilustração de tela cheia), vale o centro da tela.
  let target = null;
  function findTarget() {
    if (G.paint || !G.player || !G.map) return null;
    const near = (a, b) => Math.abs(a.x - G.player.x) - Math.abs(b.x - G.player.x), seen = e => e.x > G.cam.x && e.x < G.cam.x + 400;
    const who = Dlg.who && Dlg.who !== 'idhri' && G.ents.filter(e => e.id === Dlg.who && seen(e)).sort(near)[0];
    const it = who || (G.lastNear && G.ents.includes(G.lastNear) && seen(G.lastNear) && Math.abs(G.lastNear.x - G.player.x) < 64 ? G.lastNear : null);
    return it ? (it.x - G.cam.x) / 400 : null;
  }
  // As cartas (não o conjunto com o retrato) ficam centradas no alvo; só cedem o necessário para nada sair da tela.
  function center() {
    const W = stage.clientWidth, hand = dlg.offsetWidth, body = document.getElementById('dlgBody'), gap = Math.min(16, W * .015);
    const inner = body.offsetLeft + body.offsetWidth / 2 - hand / 2;                    // quanto as cartas ficam à direita do meio do conjunto
    const clamp = (v, half) => half * 2 + gap * 2 >= W ? W / 2 : Math.max(half + gap, Math.min(W - half - gap, v));
    const x = clamp((target ?? .5) * W - inner, hand / 2), cards = x + inner;
    dlg.style.setProperty('--mao-x', x / W * 100 + '%');
    banner.style.setProperty('--faixa-x', clamp(cards, banner.offsetWidth / 2) - cards + 'px'); // a pergunta também cabe inteira
  }
  // Toda carta tem proporção de carta (5:7). Quem cede ao texto é o tamanho da mão inteira e, por último, a letra; nunca a forma.
  function fit(cards) {
    const u = stage.clientHeight / GROUND, face = dlg.querySelector('.speech-tarot')?.offsetWidth || 0;
    const room = (stage.clientWidth - face) / u - 14, most = Math.min(Math.max(54, 104 / u), room / cards.length - 1.6);
    const over = () => cards.some(c => { const t = c.querySelector('.tc-name'), b = t.parentElement;
      return c.scrollHeight > c.clientHeight + 1 || t.scrollWidth > b.clientWidth + 1; });
    for (const letter of [1, .92, .84, .76]) for (let w = Math.min(40, most); ; w = Math.min(w + 2, most)) {
      box.style.setProperty('--carta-w', w); box.style.setProperty('--carta-f', letter);
      if (!over()) return;
      if (w >= most) break;
    }
  }
  addEventListener('resize', () => { if (dlg.classList.contains('mao')) { fit([...box.querySelectorAll('.carta')]); place(); } });

  const show = Dlg.showChoices;
  Dlg.showChoices = function (...args) {
    const labels = this.opts || [];
    if (dlg.classList.contains('service-orbit')) {
      dlg.classList.remove('service-orbit');
      this.optionIcons = labels.map((label, i) => this.optionIcons?.[i] || (QUESTION.test(label) ? 'c_scroll' : undefined));
    }
    dlg.classList.add('mao');
    const out = show.apply(this, args);
    const cards = [...box.querySelectorAll(':scope > .choice')];
    cards.forEach((card, i) => {
      card.classList.add('carta');
      card.setAttribute('aria-label', labels[i]);
      const name = card.querySelector('.tc-name'), key = name.querySelector('.reply-key');
      if (key) card.prepend(key);
      const [main, ...tail] = String(labels[i]).split(': ');
      name.textContent = main;
      if (tail.length) {
        const sub = document.createElement('span');
        sub.className = 'carta-sub'; sub.textContent = tail.join(': ');
        name.after(sub);
      }
      const spread = i - (cards.length - 1) / 2;
      card.style.setProperty('--leque', cards.length > 1 ? spread / (cards.length - 1) : 0);
    });
    box.style.setProperty('--n', cards.length);
    fit(cards);
    banner.firstChild.textContent = this.who ? document.getElementById('dlgName').textContent : '';
    banner.lastChild.textContent = this.full || '';
    target = findTarget(); // fixo enquanto a escolha estiver aberta
    place();
    return out;
  };

  // Mouse parado onde a mão surge não escolhe carta; só o movimento real muda a seleção.
  let mx = -1, my = -1;
  const moved = e => e.clientX !== mx || e.clientY !== my;
  addEventListener('pointermove', e => {
    if (!moved(e)) return;
    mx = e.clientX; my = e.clientY;
    const i = Dlg.choices ? [...box.children].indexOf(e.target.closest?.('.carta')) : -1;
    if (i >= 0 && i !== Dlg.sel) { Dlg.sel = i; Dlg.mark(); }
  }, true);
  box.addEventListener('pointerenter', e => { if (!moved(e)) e.stopPropagation(); }, true);

  // A pergunta que abre uma lista de escolhas nunca vira fala: ela vai na faixa sobre as cartas, que já surgem prontas.
  const choice = Dlg.choice;
  Dlg.choice = function (...args) {
    const wait = choice.apply(this, args);
    if (!this.choices) { this.shown = this.full.length; this.showChoices(); }
    return wait;
  };

  const open = Dlg.open, close = Dlg.close;
  Dlg.open = function (...args) { dlg.classList.remove('mao', 'mao-alta'); return open.apply(this, args); };
  Dlg.close = function (...args) { const out = close.apply(this, args); dlg.classList.remove('mao', 'mao-alta'); return out; };
  window.FFMao = true;
})();
