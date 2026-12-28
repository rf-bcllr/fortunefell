// Interface: pausa, opções, pedidos, controles e oficina em tela inteira. As demais telas recebem o mesmo sistema por menus.css.
// Itens, textos, preços e ações continuam em jogo-v190.js; esta camada lê Menu.items e o DOM do menu e desenha por cima.
(function interfaceJogo() {
  const ff = window.__ff, stage = document.getElementById('stage'), menu = document.getElementById('menu');
  if (!ff?.Menu || !stage || !document.querySelector('#boot.done, #menu.onTitle')) { requestAnimationFrame(interfaceJogo); return; }
  const { Menu, G, I, Snd } = ff, $ = id => document.getElementById(id), T = (pt, en) => G.lang === 'en' ? en : pt;
  const HOLD = 34, RES = { tchain: '#c9a2ff', pchain: '#ffb066' };
  const ui = document.createElement('section');
  ui.id = 'tela'; ui.hidden = true; stage.append(ui);

  let mode = '', shown = null, hold = 0, holding = false, armed = false, busy = false, rooms = null, entered = '';
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = i => menu.querySelector(`[data-menu-index="${i}"] .tc-art svg`)?.outerHTML || '';
  const art = i => { const a = menu.querySelector(`[data-menu-index="${i}"] :is(.tc-art,.cookbook-thumb)`); const pic = a?.matches('img') ? a : a?.querySelector('img,svg'); return pic ? `<i class="marca">${pic.outerHTML}</i>` : ''; };
  const coin = () => document.querySelector('#gold .gi')?.outerHTML || '';
  const hint = (key, text, act) => { const b = el('button', 'dica', `<kbd>${key}</kbd>${esc(text)}`); b.type = 'button'; b.tabIndex = -1; if (act) b.addEventListener('click', act); return b; };

  function screenOf() {
    if (!Menu.active || menu.hidden) return '';
    const page = menu.dataset.palacePage;
    if (menu.classList.contains('workshop-159')) return page === 'abilities' ? 'forja' : page === 'quarters' ? 'aposentos' : '';
    if (page === 'recipes' || page === 'rooms') return 'pausa';
    if (page) return '';
    if (G.state === 'paused') return 'pausa';
    return G.state === 'title' && Menu.items.length && !menu.matches('.onTitle,.ending') ? 'pausa' : '';
  }

  /* ---------- Peças comuns ---------- */
  function entry(i, cls) {
    const it = Menu.items[i], b = el('button', cls);
    b.type = 'button'; b.dataset.i = i; b.disabled = !!it.disabled;
    b.addEventListener('pointermove', () => { if (Menu.sel !== i && !it.disabled) { Menu.sel = i; Menu.mark(); Snd.fx('swap'); } });
    return b;
  }
  // Níveis como arcos em volta do ícone: um arco por nível, aceso quando comprado.
  function ring(level, max) {
    const r = 46, c = 2 * Math.PI * r, gap = max > 1 ? 14 : 0, seg = c / max - gap;
    let s = '<svg class="arcos" viewBox="0 0 100 100" aria-hidden="true">';
    for (let k = 0; k < max; k++) s += `<circle cx="50" cy="50" r="${r}" class="${k < level ? 'tem' : ''}" stroke-dasharray="${seg} ${c - seg}" stroke-dashoffset="${-(k * c / max + gap / 2)}"/>`;
    return s + `<circle class="carga" cx="50" cy="50" r="${r}" pathLength="100" stroke-dasharray="0 100"/></svg>`;
  }

  /* ---------- Pausa ---------- */
  function drawPause() {
    ui.append(el('h2', 'tela-titulo', esc($('menuTitle').textContent)));
    const scene = G.state === 'play';           // livro de receitas e aposentos, abertos dentro da cena
    const list = el('nav', 'lista'), note = $('menuSub');
    const keys = [...note.querySelectorAll('span')].filter(row => row.querySelector('kbd'));
    if (keys.length) {
      const table = el('dl', 'teclas');
      for (const row of keys) table.append(el('dt', '', esc(row.firstChild.textContent)), el('dd', '', row.querySelector('.comando').innerHTML));
      ui.append(table);
    } else if (!note.hidden && note.textContent && !Menu.items.grouped) list.append(el('p', 'vazio', esc(note.textContent)));
    Menu.items.forEach((it, i) => {
      if(it.request){
        const b=entry(i,'linha pedido'+(it.request.done?' feito':''));
        b.innerHTML='<i class="marca">'+icon(i)+'</i><span>'+esc(it.label)+'</span>'+(it.sub?'<em>'+esc(it.sub)+'</em>':'');
        b.onclick=()=>{Snd.unlock();if(Menu.sel===i)Menu.activate();else{Menu.sel=i;Menu.mark();}};
        list.append(b);return;
      }
      if (it.disabled || it.credit) {          // pedidos e créditos: para ler, não para escolher
        list.append(el('div', 'leitura', `${it.disabled ? icon(i) : ''}<div><b>${esc(it.label)}</b>${it.sub ? `<p>${window.FFTeclas.html(it.sub)}</p>` : ''}</div>`));
        return;
      }
      const [name, value] = scene && it.sub ? [it.label, it.sub] : /: /.test(it.label) ? it.label.split(/: (.*)/s) : [it.label];
      const b = entry(i, 'linha');
      b.innerHTML = `${scene ? art(i) : ''}<span>${esc(name)}</span>${value ? `<em>${esc(value)}</em>` : ''}`;
      b.addEventListener('click', () => { Snd.unlock(); Menu.sel = i; Menu.activate(); });
      list.append(b);
    });
    if (keys.length) list.classList.add('so-voltar');
    if (Menu.items.some(it => it.credit)) { Menu.sel = Menu.items.length - 1; list.classList.add('creditos');
      // duas colunas soltas: a altura de um item não empurra o vizinho do outro lado
      const cols = [el('div', 'coluna'), el('div', 'coluna')];
      [...list.querySelectorAll(':scope > .leitura')].forEach((n, i) => cols[i % 2].append(n)); list.prepend(...cols); }
    list.classList.toggle('pedidos',!!list.querySelector('.pedido'));
    ui.append(list);
    if(list.classList.contains('pedidos'))ui.append(el('aside','ficha ficha-pedido'));
    const cards = [...$('arcanaSide').querySelectorAll('.side-card')];
    if (!list.classList.contains('pedidos') && G.state === 'paused' && cards.length >= 4 && !keys.length) {
      const [goal, requests, realm, stats] = cards, side = el('aside', 'resumo');
      side.innerHTML = `<section class="meta"><h3>${esc(goal.querySelector('h4').textContent)}</h3><p>${goal.querySelector('p').innerHTML}</p></section>
        <section><h3>${esc(requests.querySelector('h4').textContent)}</h3><p>${requests.querySelector('p').innerHTML}</p></section>
        <section class="reino">${realm.querySelector('img')?.outerHTML || ''}<div><h3>${esc(realm.querySelector('h4').textContent)}</h3>${realm.querySelector('p').outerHTML}</div></section>
        <section class="contas">${stats.querySelector('.stats').innerHTML}</section>`;
      ui.append(side);
    }
    const root = menu.classList.contains('pause-root');
    foot(hint('↑↓', T('Escolher', 'Choose')), hint('E', T('Confirmar', 'Confirm')),
      hint('Esc', root ? T('Continuar', 'Resume') : T('Voltar', 'Back'), () => { I.pressedSet.pause = true; }));
    ui.classList.toggle('raiz', root); ui.classList.toggle('titulo', G.state === 'title'); ui.classList.toggle('cena', scene);
  }
  // Ficha do pedido em foco: quem pediu, objetivos, itens em mãos e recompensa.
  let asked = null;
  function drawRequest() {
    const box = ui.querySelector('.ficha-pedido'); if (!box) return;
    const it = Menu.items[Menu.sel], d = it?.request || asked, confirm = ui.querySelector('.dicas .dica:nth-child(2)');
    // Em Voltar, a ficha continua mostrando o último pedido visto.
    if (confirm) { const read = it?.request?.items.some(x => x.read); confirm.hidden = !!it?.request && !read; confirm.lastChild.textContent = read ? T('Ler o poema', 'Read the poem') : T('Confirmar', 'Confirm'); }
    if (!d || box.dataset.de === String(Menu.items.findIndex(x => x.request === d))) return;
    asked = d; box.dataset.de = Menu.items.findIndex(x => x.request === d); box.scrollTop = 0;
    const title = Menu.items[box.dataset.de].label;
    box.style.setProperty('--luz', d.color || '#f6d58d');
    box.innerHTML = `<header>${d.portrait ? `<img class="rosto" src="${d.portrait}" alt="">` : ''}<div><h3>${esc(title)}</h3>${d.giver || d.realm ? `<p class="de">${esc([d.giver, d.realm].filter(Boolean).join(' · '))}</p>` : ''}</div></header>
      ${d.quote ? `<blockquote>“${esc(d.quote)}”</blockquote>` : ''}
      <section><h4>${T('Objetivos', 'Objectives')}</h4><ul class="metas">${d.goals.map(g => `<li class="${g.done ? 'ok' : ''}${g.inner ? ' dentro' : ''}"><i aria-hidden="true"></i><span>${esc(g.text)}${g.done ? `<span class="so-leitor">${T(' Feito.', ' Done.')}</span>` : ''}</span>${g.count ? `<b>${g.count}</b>` : ''}</li>`).join('')}</ul></section>
      ${d.items.length ? `<section><h4>${T('Itens', 'Items')}</h4><ul class="itens">${d.items.map(x => `<li>${x.picture ? `<img src="${x.picture}" alt="">` : x.icon || ''}<span>${esc(x.label)}</span>${x.count ? `<b>×${x.count}</b>` : ''}</li>`).join('')}</ul></section>` : ''}
      ${d.reward ? `<section class="paga"><h4>${d.done ? T('Recompensa recebida', 'Reward received') : T('Recompensa', 'Reward')}</h4><p>${coin()}<b>${d.reward}</b></p></section>` : ''}`;
  }
  const foot = (...hints) => { const f = el('footer', 'dicas'); f.append(...hints); ui.append(f); };

  /* ---------- Oficina ---------- */
  // Os detalhes dos aposentos só existem na página de encomenda; ela é aberta e fechada no mesmo quadro para lê-los.
  function readRooms() {
    const ids = ['royal_bed', 'royal_kitchen', 'irlyn_room'], sel = Menu.sel, count = Menu.items.length;
    rooms = {};
    for (let i = 2; i < count - 1; i++) {
      Menu.items[i].act();
      const panel = menu.querySelector('.room-order'), order = Menu.items[0], price = /(\d+)/.exec(order.label);
      rooms[i] = { level: panel.querySelector('h3').textContent, text: panel.querySelector('p').textContent, gain: panel.querySelector('b').textContent,
        cost: price && /·/.test(order.label) ? +price[1] : null, can: !order.disabled, image: 'lugares/' + ids[i - 2] + '.webp' };
      Menu.items[1].act();
    }
    Menu.sel = sel;
  }
  const info = i => {
    const it = Menu.items[i];
    if (!it) return null;
    if (mode === 'aposentos') { const r = rooms[i]; return r && { ...r, name: it.label, i, done: r.cost === null, level: r.level }; }
    return it.card && { i, name: it.label, text: it.sub, cost: it.cost, done: it.cost === null, can: it.cost !== null && G.gold >= it.cost,
      level: it.cost === null ? T('Nível máximo', 'Maximum level') : it.max > 1 ? T('Nível ', 'Level ') + it.lvl + ' → ' + (it.lvl + 1) : '' };
  };
  function drawWorkshop() {
    const head = el('header', 'topo');
    head.append(el('h2', 'tela-titulo', esc($('menuTitle').textContent)));
    const tabs = el('div', 'abas'); tabs.setAttribute('role', 'tablist');
    for (const i of [0, 1]) {
      const b = entry(i, 'aba'); b.textContent = Menu.items[i].label; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String((mode === 'forja' ? 0 : 1) === i));
      b.addEventListener('click', () => { Snd.fx('swap'); Menu.items[i].act(); });
      tabs.append(b);
    }
    head.append(tabs, el('div', 'saldo', coin() + `<b>${G.gold}</b>`));
    ui.append(head);
    const tree = el('div', 'arvore');
    let column = null;
    const add = (i, node) => {
      const it = Menu.items[i], b = entry(i, 'no');
      const [level, max] = mode === 'forja' ? [it.lvl, it.max] : [rooms[i].cost === null ? 2 : 1, 2], d = info(i);
      if (RES[it.card]) b.style.setProperty('--luz', RES[it.card]);
      b.classList.toggle('completo', d.done); b.classList.toggle('falta', !d.done && !d.can); b.classList.toggle('iniciado', level > 0);
      b.innerHTML = `<i class="disco">${ring(level, max)}${icon(i)}</i><span>${esc(it.label)}</span>`;
      b.addEventListener('pointerdown', e => { if (e.button === 0) { Menu.sel = i; Menu.mark(); armed = holding = true; } });
      node.append(b);
    };
    if (mode === 'forja') for (const child of $('menuItems').children) {
      if (child.matches('h3')) { column = el('section', 'ramo', `<h3>${esc(child.textContent)}</h3>`); tree.append(column); }
      else if (Menu.items[child.dataset.menuIndex]?.card) add(+child.dataset.menuIndex, column || tree);
    } else {
      column = el('section', 'ramo largo'); tree.append(column);
      for (let i = 2; i < Menu.items.length - 1; i++) add(i, column);
    }
    ui.append(tree, el('aside', 'ficha'));
    foot(hint('← →', T('Navegar', 'Navigate')), hint('Q', mode === 'forja' ? Menu.items[1].label : Menu.items[0].label, switchTab), hint('Esc', T('Sair', 'Leave'), () => Menu.close()));
  }
  function switchTab() {
    const it = Menu.items[mode === 'forja' ? 1 : 0];
    if (it && !it.disabled) { Snd.fx('swap'); it.act(); }
  }
  function drawDetail() {
    const box = ui.querySelector('.ficha'), d = info(Menu.sel);
    if (!box || !d) return;
    const missing = d.cost - G.gold, node = Menu.items[d.i];
    box.style.setProperty('--luz', RES[node.card] || '#f6d58d');
    box.innerHTML = `<div class="vitrine${d.image ? ' foto' : ''}">${d.image ? `<img src="${d.image}" alt="">` : icon(d.i)}</div>
      <h3>${esc(d.name)}</h3>${d.level ? `<p class="nivel">${esc(d.level)}</p>` : ''}
      <p class="efeito">${esc(d.text)}</p>${d.gain ? `<p class="ganho">${esc(d.gain)}</p>` : ''}`;
    if (d.done) { if (mode === 'aposentos') box.append(el('p', 'pronto', T('Melhoria instalada', 'Upgrade installed'))); return; }
    const buy = el('button', 'forjar', `<i></i><kbd>E</kbd><span>${d.can ? T('Segure para forjar', 'Hold to forge') : T(`Faltam ${missing} pepitas`, `${missing} more nuggets needed`)}</span><b>${coin()}${d.cost}</b>`);
    buy.type = 'button'; buy.tabIndex = -1; buy.classList.toggle('sem', !d.can);
    buy.addEventListener('pointerdown', e => { if (e.button === 0) armed = holding = true; });
    box.append(buy);
  }
  function forge() {
    const d = info(Menu.sel);
    if (!d || d.done || !d.can) return;
    const key = Menu.items[d.i].card, before = G.gold;
    busy = true;
    Menu.items[d.i].act();                       // página de confirmação do jogo, no mesmo quadro
    if (!Menu.items[0].disabled) Menu.items[0].act();
    busy = false;
    if (!Menu.active) { sync(); return; }        // encomenda de aposento: o jogo fecha a oficina e Halberk responde
    const i = Menu.items.findIndex(it => it.card === key);
    if (i >= 0) Menu.sel = i;
    shown = null; Menu.mark(); sync();
    ui.querySelector(`.no[data-i="${i}"]`)?.classList.add('forjado');
    count(ui.querySelector('.saldo b'), before, G.gold);
  }
  function count(node, from, to) {
    if (!node || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t0 = performance.now();
    (function step(t) { const k = Math.min(1, (t - t0) / 420); node.textContent = Math.round(from + (to - from) * k); if (k < 1 && node.isConnected) requestAnimationFrame(step); })(t0);
  }
  function setHold(v) {
    hold = v;
    ui.querySelector('.no.foco .carga')?.setAttribute('stroke-dasharray', `${v * 100} 100`);
    ui.querySelector('.forjar')?.style.setProperty('--carga', v);
  }

  /* ---------- Ciclo ---------- */
  function sync() {
    if (busy) return;
    const next = screenOf();
    keysFor(next);
    if (!next) { if (mode) { mode = ''; shown = null; entered = ''; ui.hidden = true; ui.replaceChildren(); stage.classList.remove('com-tela'); } return; }
    if (shown !== Menu.items) {
      if (next === 'aposentos') { busy = true; readRooms(); busy = false; }
      mode = next; shown = Menu.items; armed = holding = false; hold = 0;
      const key = next + $('menuTitle').textContent;
      ui.className = next; ui.classList.toggle('entra', key !== entered); entered = key;
      ui.replaceChildren(); ui.hidden = false; stage.classList.add('com-tela');
      if (next === 'pausa') drawPause(); else drawWorkshop();
    }
    ui.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('foco', +b.dataset.i === Menu.sel));
    const now = ui.querySelector('.foco'); now?.focus({ preventScroll: true }); if (now?.closest('.lista')) now.scrollIntoView({ block: 'nearest' });
    if (mode !== 'pausa') { setHold(0); drawDetail(); } else drawRequest();
  }
  // Rodapé de comandos das telas que continuam no menu do jogo.
  const keysBar = document.createElement('footer'); keysBar.id = 'tela-dicas'; keysBar.className = 'dicas'; keysBar.hidden = true; stage.append(keysBar);
  function keysFor(next) {
    const page = menu.dataset.palacePage, leave = menu.matches('.treasuryMenu,.chancery,.letterView,.desk-detail,[data-palace-page=recipes],[data-palace-page=recipe]');
    keysBar.hidden = !!next || !Menu.active || menu.hidden || !(leave || page === 'folio' || page === 'chapter-selector');
    if (keysBar.hidden) return;
    const pause = () => { I.pressedSet.pause = true; };
    keysBar.classList.toggle('no-codice', page === 'folio');
    keysBar.replaceChildren(...(page === 'folio' ? [hint('← →', T('Trocar aba', 'Switch tab')), hint('E', T('Abrir', 'Open')), hint('Esc', T('Voltar', 'Back'), pause)]
      : [hint('↑↓', T('Escolher', 'Choose')), hint('E', T('Confirmar', 'Confirm')), hint('Esc', leave ? T('Sair', 'Leave') : T('Voltar', 'Back'), pause)]));
  }
  let queued = false;
  const later = () => { if (busy || queued) return; queued = true; queueMicrotask(() => { queued = false; sync(); }); };
  const mark = Menu.mark, close = Menu.close, update = Menu.update;
  Menu.mark = function (...a) { const r = mark.apply(this, a); later(); return r; };
  Menu.close = function (...a) { const r = close.apply(this, a); later(); return r; };

  // Direções seguem a posição na tela: o nó mais próximo naquele sentido.
  function go(dx, dy) {
    const now = ui.querySelector('.foco');
    if (!now) return;
    const a = now.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, score = Infinity;
    for (const b of ui.querySelectorAll('.no')) {
      if (b === now) continue;
      const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, along = x * dx + y * dy, off = Math.abs(x * dy) + Math.abs(y * dx);
      if (along > 4 && along + off * 2.2 < score && !(dy && off > a.width)) { score = along + off * 2.2; best = b; }
    }
    if (best) { Menu.sel = +best.dataset.i; Menu.mark(); Snd.fx('swap'); }
  }
  Menu.update = function (...args) {
    if (!this.active || !mode || screenOf() !== mode) return update.apply(this, args);
    if (mode === 'pausa') return update.apply(this, args);
    if (I.pressed('swap')) { switchTab(); return; }
    if (I.pressed('left')) go(-1, 0); else if (I.pressed('right')) go(1, 0);
    else if (I.pressed('up')) go(0, -1); else if (I.pressed('down')) go(0, 1);
    if (I.pressed('interact') || I.pressed('jump')) armed = true;
    const down = I.down('interact') || I.down('jump') || holding, d = info(this.sel);
    if (!armed || !down) { armed = holding = false; if (hold) setHold(0); return; }
    if (!d || d.done) { armed = holding = false; return; }
    if (!d.can) {
      armed = holding = false; Snd.fx('tink');
      const buy = ui.querySelector('.forjar'); buy?.classList.remove('nega'); void buy?.offsetWidth; buy?.classList.add('nega');
      return;
    }
    const v = hold + (G.opts.assist ? 1 : 1 / HOLD);
    if (v >= 1) { armed = holding = false; setHold(0); forge(); } else setHold(v);
  };
  for (const type of ['pointerup', 'pointercancel', 'blur']) addEventListener(type, () => { holding = false; });
})();
