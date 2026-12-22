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
  }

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

  const open = Dlg.open, close = Dlg.close;
  Dlg.open = function (...args) { dlg.classList.remove('mao', 'mao-alta'); return open.apply(this, args); };
  Dlg.close = function (...args) { const out = close.apply(this, args); dlg.classList.remove('mao', 'mao-alta'); return out; };
  window.FFMao = true;
})();
