/* Fortune Fell v160 · Oficina: semântica das abas, tecla Esc dentro do botão e subtítulo em partes. */
(() => {
  function refine() {
    const menu = document.getElementById('menu');
    if (!menu || !menu.classList.contains('workshop-159')) return;
    const tabs = menu.querySelector('.workshop-tabs-159');
    if (tabs) {
      tabs.setAttribute('role', 'tablist');
      // A aba atual é marcada logo depois de Menu.show; sincroniza no fim da mesma tarefa.
      const sync = () => {
        for (const tab of tabs.querySelectorAll('.tarot')) {
          tab.setAttribute('role', 'tab');
          tab.setAttribute('aria-selected', tab.getAttribute('aria-current') === 'page' ? 'true' : 'false');
        }
      };
      sync();
      queueMicrotask(sync);
    }
    const footer = menu.querySelector('.workshop-footer-159');
    const key = footer?.querySelector(':scope > kbd');
    const exit = footer?.querySelector('.tarot');
    if (key && exit) { key.setAttribute('aria-hidden', 'true'); exit.append(key); }
    const sub = document.getElementById('menuSub');
    if (sub && !sub.children.length && sub.textContent.includes(' · ')) {
      const parts = sub.textContent.split(' · ');
      const detail = /^(ability|commission)$/.test(menu.dataset.palacePage || '');
      sub.textContent = '';
      parts.forEach((part, i) => {
        const el = document.createElement('span');
        el.className = detail && i === 0 ? 'ws-desc' : 'ws-chip';
        el.textContent = part;
        sub.append(el);
      });
    } else if (sub && !sub.children.length && sub.textContent.trim()) {
      const el = document.createElement('span');
      el.className = 'ws-chip';
      el.textContent = sub.textContent;
      sub.textContent = '';
      sub.append(el);
    }
  }
  function install() {
    const f = window.__ff;
    if (!f?.Menu?.show || !/layoutWorkshop159/.test(String(f.Menu.show))) { setTimeout(install, 100); return; }
    const show = f.Menu.show;
    f.Menu.show = function (...args) { const out = show.apply(this, args); refine(); return out; };
  }
  install();
})();
