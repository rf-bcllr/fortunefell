/* Fortune Fell · cutscenes em vitral. O vídeo ocupa a tela inteira do jogo, sem controles:
   o jogador assiste ou aperta Esc (a mesma tecla que já pulava o prólogo). As legendas estão no vídeo. */
window.FFCutscene = (() => {
  const base = document.currentScript.src.replace(/[^/]*$/, '');
  const css = document.createElement('style');
  css.textContent = `#cutscene{position:absolute;inset:0;z-index:60;background:#000;overflow:hidden;cursor:none}
#cutscene video{display:block;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .35s linear;pointer-events:none}
#cutscene.on video{opacity:1}
#stage.cutscene #skip{z-index:61}`;
  document.head.append(css);
  let ready = null, now = null;
  const make = file => {
    const v = document.createElement('video');
    v.preload = 'auto'; v.playsInline = true; v.controls = false; v.disablePictureInPicture = true; v.tabIndex = -1;
    v.setAttribute('aria-hidden', 'true'); v.src = base + file + '.mp4';
    return { file, v };
  };
  const drop = v => { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); };
  return {
    get state() { return now ? now.state : 'idle'; },
    get file() { return now && now.file; },
    get video() { return now && now.v; },
    // Adianta o carregamento da próxima cena.
    prepare(file) {
      if (now || (ready && ready.file === file)) return;
      if (ready) drop(ready.v);
      ready = file ? make(file) : null;
    },
    start(file, sound) {
      this.stop();
      const item = ready && ready.file === file && !ready.v.error ? ready : make(file);
      if (ready && ready !== item) drop(ready.v);
      ready = null;
      const { v } = item, box = document.createElement('div');
      box.id = 'cutscene'; box.append(v);
      const stage = document.getElementById('stage');
      stage.append(box); stage.classList.add('cutscene');
      now = { file, v, box, state: 'loading' };
      const me = now, set = s => { if (now === me && me.state !== 'failed' && me.state !== 'ended') me.state = s; };
      v.volume = .8; v.muted = !sound;
      v.onplaying = () => { clearTimeout(me.limit); box.classList.add('on'); set('playing'); };
      v.onended = () => set('ended');
      v.onerror = () => set('failed');
      me.limit = setTimeout(() => { if (me.state === 'loading') set('failed'); }, 20000);
      me.away = () => { if (document.hidden) v.pause(); else if (me.state !== 'ended' && me.state !== 'failed') v.play().catch(() => {}); };
      document.addEventListener('visibilitychange', me.away);
      v.play().catch(e => { if (e.name !== 'AbortError') set('failed'); });
    },
    // Apaga imagem e som em ~0,35 s; o jogo só volta quando done() for verdade.
    fade() {
      if (!now || now.fading) return;
      const { v, box } = now, from = v.volume, t0 = performance.now(); now.fading = true;
      box.classList.remove('on');
      const step = () => { const k = Math.min(1, (performance.now() - t0) / 340); v.volume = from * (1 - k); if (k < 1 && v.src) setTimeout(step, 30); };
      step(); now.until = t0 + 380;
    },
    done() { return !now || performance.now() >= (now.until || Infinity); },
    stop() {
      if (!now) return;
      clearTimeout(now.limit); document.removeEventListener('visibilitychange', now.away);
      drop(now.v); now.box.remove(); document.getElementById('stage').classList.remove('cutscene'); now = null;
    },
  };
})();
