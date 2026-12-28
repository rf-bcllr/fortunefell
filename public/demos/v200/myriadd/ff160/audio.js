/* Fortune Fell v160 · A música abaixa enquanto alguém fala (audio-design: ducking).
   Um nó de ganho próprio entra entre o barramento da música (Snd.bus) e o volume geral (Snd.gain).
   O barramento continua livre para os fades de troca de música; só este nó sobe e desce.
   Efeitos e as "bipadas" do texto não passam por ele, então ficam no mesmo volume. */
(() => {
  const DUCK = 0.45, DOWN = 0.25, UP = 0.6;
  let duck = null;

  // A música sai do barramento direto para o volume geral ou, depois de Snd.room(), por um par
  // seco/reverberado. O nó entra no fim de qualquer um dos dois caminhos, e de novo se room() rodar depois.
  function route(S) {
    if (S.rev && S.dry && S.wet) {
      S.dry.disconnect(); S.wet.disconnect();
      S.dry.connect(duck); S.wet.connect(duck);
    } else {
      S.bus.disconnect(); S.bus.connect(duck);
    }
  }

  function install(S) {
    if (duck) return true;
    if (!S.ctx || !S.bus || !S.gain) return false;
    try {
      duck = S.ctx.createGain();
      duck.gain.value = 1;
      duck.connect(S.abyss ? S.abyss() : S.gain); // no mergulho a trilha passa pelo filtro
      route(S);
      const room = S.room;
      S.room = function () { const had = !!this.rev; const r = room.apply(this, arguments); if (!had && this.rev) route(this); return r; };
    } catch (e) { duck = null; }
    return !!duck;
  }

  function talking() {
    const d = document.querySelector('#dlg');
    return !!d && !d.hidden;
  }

  let lastTarget;
  function apply() {
    const S = window.__ff && window.__ff.Snd;
    if (!S || !install(S)) return;
    const t = S.ctx.currentTime, g = duck.gain, target = window.__ff.G.state==='paused' || !window.__ff.G.opts.sound ? 0 : talking() ? DUCK : 1;
    if (lastTarget === target) return;
    lastTarget = target;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(target, t + (target === 0 ? .025 : target < 1 ? DOWN : UP));
  }

  function watch() {
    const d = document.querySelector('#dlg');
    if (!d) return setTimeout(watch, 300);
    new MutationObserver(apply).observe(d, { attributes: true, attributeFilter: ['hidden'] });
    // O contexto de áudio só nasce no primeiro toque do jogador; tenta encaixar o nó até ele existir.
    const wait = setInterval(() => { apply(); if (duck) clearInterval(wait); }, 500);
  }
  const music=window.__ff.Snd, prior=music.tickMusic;
  music.tickMusic=function(...args){
    const result=prior.apply(this,args);
    apply();
    return result;
  };
  watch();
})();
