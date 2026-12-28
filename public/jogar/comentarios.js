// Comentários dos testadores. O jogo avisa quando a história termina (fim); só então o formulário abre.
// O progresso, o rascunho e o "já enviei" ficam no navegador da pessoa, como o save.
(() => {
  // Para onde vai o que a pessoa escreve. Sem endereço, o convite não aparece.
  const DESTINO = window.FF_COMENTARIOS || {
    url: 'https://docs.google.com/forms/d/e/1FAIpQLScx8naTS8lsi6ahnXNxGetFEbc5M39NSffjiFhN6AFJQsr5SQ/formResponse',
    campos: { opiniao: 'entry.731834581', problema: 'entry.544719351', nome: 'entry.843399338', estatisticas: 'entry.940158128' },
  };
  const FIM = 'fortune-fell-jogar-fim', RASCUNHO = 'fortune-fell-jogar-comentario', ENVIADO = 'fortune-fell-jogar-enviado';
  const le = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const poe = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
  let acabou = false, caixa = null, partida = '';

  const estilo = document.createElement('style');
  estilo.textContent = `
#comentario { --ouro:#f6d58d; --papel:#fbf1de; --calmo:#b9aecb; position:absolute; inset:0; z-index:30; overflow:auto; display:grid; padding:calc(var(--u)*10);
  color:var(--papel); font:500 calc(var(--u)*7.4)/1.35 var(--ff-body); background:radial-gradient(90% 100% at 50% 50%,#1a142af2,#0b0916fa 78%); }
#comentario form { margin:auto; width:min(100%,calc(var(--u)*230)); display:grid; gap:calc(var(--u)*4.6); }
#comentario h2 { margin:0; font:600 calc(var(--u)*15)/1.05 var(--ff-display); }
#comentario p { margin:0; text-wrap:pretty; }
#comentario .intro { color:#d9cfe4; }
#comentario .nota { margin-top:calc(var(--u)*-3); color:#d9cfe4; font-size:.92em; }
#comentario label { display:grid; gap:calc(var(--u)*2.4); font:600 calc(var(--u)*7.4)/1.2 var(--ff-display); color:var(--ouro); }
#comentario label small { font:italic 500 .86em/1 var(--ff-body); color:var(--calmo); }
#comentario :is(textarea,input) { box-sizing:border-box; width:100%; padding:calc(var(--u)*3) calc(var(--u)*4); border:1px solid #8d7fa6; border-radius:calc(var(--u)*2); background:#0c0a18; color:var(--papel); font:500 max(16px,calc(var(--u)*7))/1.35 var(--ff-body); user-select:text; resize:vertical; }
#comentario :is(textarea,input,button):focus-visible { outline:2px solid var(--ouro); outline-offset:2px; }
#comentario .acoes { display:flex; flex-wrap:wrap; gap:calc(var(--u)*6); align-items:center; }
#comentario button { min-height:44px; padding:0 calc(var(--u)*9); border:1px solid #8d7fa6; border-radius:calc(var(--u)*2); background:none; color:var(--papel); font:600 calc(var(--u)*7.4)/1 var(--ff-display); cursor:pointer; }
#comentario button[type=submit] { background:var(--ouro); border-color:var(--ouro); color:#1b1628; }
#comentario button:disabled { opacity:.6; cursor:default; }
#comentario .aviso { color:#ffb7a1; }
#comentario .aviso:empty { display:none; }`;
  document.head.append(estilo);

  const jogo = () => window.__ff, T = (pt, en) => jogo().G.lang === 'en' ? en : pt;
  const liberado = () => !!DESTINO.url && (acabou || !!le(FIM));

  function fecha() {
    if (!caixa) return;
    caixa.remove(); caixa = null; jogo().I.keys = {}; jogo().I.flush();
  }
  function abrir() {
    if (caixa || !liberado()) return;
    const d = (() => { try { return JSON.parse(le(RASCUNHO)) || {}; } catch { return {}; } })();
    caixa = document.createElement('section');
    caixa.id = 'comentario'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true'); caixa.setAttribute('aria-labelledby', 'comentario-titulo');
    caixa.innerHTML = `<form>
      <h2 id="comentario-titulo">${T('O que você achou?', 'What did you think?')}</h2>
      <p class="intro">${T('Você chegou ao fim de Fortune Fell. Seu comentário vai direto para quem fez o jogo, junto com as estatísticas da sua partida.', 'You reached the end of Fortune Fell. Your comment goes straight to the person who made it, along with your run statistics.')}</p>
      <label>${T('Sua opinião sobre o jogo', 'Your thoughts on the game')}<textarea name="opiniao" rows="3" maxlength="4000" required></textarea></label>
      <label><span>${T('Algo travou ou confundiu você?', 'Did anything break or confuse you?')} <small>${T('opcional', 'optional')}</small></span><textarea name="problema" rows="2" maxlength="4000"></textarea></label>
      <label><span>${T('Seu nome', 'Your name')} <small>${T('opcional', 'optional')}</small></span><input name="nome" maxlength="120" autocomplete="name" aria-describedby="comentario-nome"></label>
      <p class="nota" id="comentario-nome">${T('É com este nome que você vai aparecer nos agradecimentos dos créditos do jogo. Se preferir ficar de fora, deixe em branco.', 'This is the name that will appear in the game’s credits, with our thanks. If you would rather stay out of them, leave it blank.')}</p>
      <p class="aviso" role="alert"></p>
      <div class="acoes"><button type="submit">${T('Enviar comentário', 'Send comment')}</button><button type="button" class="sair">${T('Agora não', 'Not now')}</button></div></form>`;
    const form = caixa.querySelector('form'), aviso = caixa.querySelector('.aviso'), envia = form.querySelector('[type=submit]');
    const texto = nome => form.elements[nome].value.trim(), nomes = ['opiniao', 'problema', 'nome'];
    for (const n of nomes) form.elements[n].value = d[n] || '';
    form.addEventListener('input', () => { aviso.textContent = ''; poe(RASCUNHO, JSON.stringify(Object.fromEntries(nomes.map(n => [n, form.elements[n].value])))); });
    form.noValidate = true;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (envia.disabled) return;
      if (!texto('opiniao')) { aviso.textContent = T('Escreva sua opinião antes de enviar.', 'Write your thoughts before sending.'); form.elements.opiniao.focus(); return; }
      const dados = new URLSearchParams();
      for (const n of nomes) dados.append(DESTINO.campos[n], texto(n));
      const guardado = le(FIM);
      dados.append(DESTINO.campos.estatisticas, partida || (guardado && guardado !== '1' ? guardado : ''));
      envia.disabled = true; envia.textContent = T('Enviando…', 'Sending…');
      try {
        await fetch(DESTINO.url, { method: 'POST', mode: 'no-cors', body: dados });
        poe(RASCUNHO, null); poe(ENVIADO, '1');
        form.innerHTML = `<h2 id="comentario-titulo">${T('Comentário enviado', 'Comment sent')}</h2><p class="intro">${T('Obrigado por jogar até o fim e contar como foi.', 'Thank you for playing to the end and telling us how it went.')}</p><div class="acoes"><button type="button" class="sair">${T('Voltar ao título', 'Back to title')}</button></div>`;
        const sair = form.querySelector('.sair'); sair.addEventListener('click', fecha); sair.focus();
      } catch {
        envia.disabled = false; envia.textContent = T('Enviar comentário', 'Send comment');
        aviso.textContent = T('Não foi possível enviar. Confira a internet e tente de novo; seu texto continua aqui.', 'Unable to send. Check your connection and try again; your text is still here.');
      }
    });
    caixa.querySelector('.sair').addEventListener('click', fecha);
    // O que se digita ou clica aqui não chega ao jogo.
    for (const tipo of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'mousedown', 'click', 'wheel']) caixa.addEventListener(tipo, e => {
      e.stopPropagation();
      if (tipo !== 'keydown') return;
      if (e.key === 'Escape') { e.preventDefault(); fecha(); }
      if (e.key === 'Tab') {
        const f = [...caixa.querySelectorAll('textarea,input,button:not(:disabled)')], i = f.indexOf(document.activeElement);
        if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0).focus(); }
      }
    });
    document.getElementById('stage').append(caixa);
    form.elements.opiniao.focus();
  }

  window.FFComentarios = {
    fim(estatisticas) { acabou = true; partida = estatisticas || ''; poe(FIM, partida || '1'); },
    liberado, abrir,
    convidar() { if (!le(ENVIADO)) abrir(); },
  };
})();
