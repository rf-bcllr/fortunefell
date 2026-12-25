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

  /* As cartas pertencem a alguém: a quem está conversando ou, quando a decisão é do protagonista, a Idhrí.
     Ficam logo acima ou logo abaixo dele, do lado em que a câmera deixa mais espaço, e o acompanham se a câmera ainda estiver parando. */
  const GAP = 8, EDGE = 4, PEOPLE = new Set(['npc', 'fig', 'courierPost', 'moorCompanion']);
  let owner = null, up = true, size = null;
  function findOwner() {
    if (G.paint || !G.player || !G.map) return null;
    const seen = e => e.x > G.cam.x && e.x < G.cam.x + 400 && e.y > G.cam.y && e.y - 40 < G.cam.y + GROUND;
    const who = Dlg.who && Dlg.who !== 'idhri' && Dlg.actorOf?.(Dlg.who);
    if (who && seen(who.actor)) return who;
    const near = G.lastNear;
    if (!Dlg.who && near && PEOPLE.has(near.type) && G.ents.includes(near) && seen(near) && Math.abs(near.x - G.player.x) < 64) return { actor: near, head: 42 };
    return { actor: G.player, head: 42 };
  }
  const sides = () => { const feet = owner.actor.y - G.cam.y; return { feet, above: feet - owner.head - GAP - EDGE, below: GROUND - feet - GAP - EDGE }; };
  const bannerRoom = () => banner.offsetHeight + parseFloat(getComputedStyle(banner).marginBottom);
  function measure() {
    const body = document.getElementById('dlgBody');
    size = { W: stage.clientWidth, H: stage.clientHeight, w: dlg.offsetWidth, h: dlg.offsetHeight, face: banner.offsetWidth, top: bannerRoom(),
      inner: body.offsetLeft + body.offsetWidth / 2 - dlg.offsetWidth / 2 }; // quanto as cartas ficam à direita do meio do conjunto
  }
  function place() { measure(); put(); }
  function put() {
    const { W, H, w, h, inner } = size, u = H / GROUND, gap = Math.min(16, W * .015);
    const clamp = (v, half) => half * 2 + gap * 2 >= W ? W / 2 : Math.max(half + gap, Math.min(W - half - gap, v));
    // As cartas (não o conjunto com o retrato) ficam centradas no dono; só cedem o necessário para nada sair da tela.
    const x = clamp((owner ? (owner.actor.x - G.cam.x) / 400 : .5) * W - inner, w / 2), cards = x + inner;
    let y = H - h - 3 * u;
    if (owner) { const { feet, above, below } = sides(), need = h / u + size.top / u;
      if ((up ? above : below) < need && (up ? below : above) > (up ? above : below)) up = !up; // ele se moveu e o lado deixou de caber
      y = up ? (feet - owner.head - GAP) * u - h : (feet + GAP) * u + size.top;
      y = Math.max(size.top + EDGE * u, Math.min(H - h - EDGE * u, y)); }
    dlg.style.setProperty('--mao-x', Math.round(x) + 'px');
    dlg.style.setProperty('--mao-y', Math.round(y) + 'px');
    banner.style.setProperty('--faixa-x', clamp(cards, size.face / 2) - cards + 'px'); // a pergunta também cabe inteira
  }
  function follow() {
    if (!owner || !Dlg.choices || !dlg.classList.contains('mao')) return;
    put(); requestAnimationFrame(follow);
  }
  // Toda carta tem proporção de carta (5:7). Quem cede ao texto é o tamanho da mão inteira e, por último, a letra; nunca a forma.
  function fit(cards) {
    const u = stage.clientHeight / GROUND, face = dlg.querySelector('.speech-tarot')?.offsetWidth || 0;
    const tall = owner ? Math.max(34, ((up ? sides().above : sides().below) - bannerRoom() / u) * 5 / 7) : 1e9; // cabe entre o personagem e a borda da tela
    const room = (stage.clientWidth - face) / u - 14, most = Math.min(Math.max(54, 104 / u), room / cards.length - 1.6, tall);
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
    banner.firstChild.textContent = this.who ? document.getElementById('dlgName').textContent : '';
    banner.lastChild.textContent = this.full || '';
    owner = findOwner(); // dono e lado não mudam enquanto a escolha estiver aberta
    if (owner) { const r = sides(); up = r.above >= r.below; }
    dlg.classList.toggle('mao-baixo', !owner || !up);
    fit(cards);
    place(); follow();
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
  Dlg.open = function (...args) { dlg.classList.remove('mao', 'mao-baixo'); return open.apply(this, args); };
  Dlg.close = function (...args) { const out = close.apply(this, args); dlg.classList.remove('mao', 'mao-baixo'); return out; };
  window.FFMao = true;
})();
