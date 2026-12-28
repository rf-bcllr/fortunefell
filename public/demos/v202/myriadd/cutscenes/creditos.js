/* Fortune Fell · créditos finais. O vídeo dos vitrais não tem letra nenhuma: os nomes são texto,
   escritos aqui por cima dele, e seguem o relógio do próprio vídeo (pausar o vídeo pausa os nomes).
   Cada cartela: [entra, sai, lado, papel [pt, en], nomes, linha menor [pt, en]]. Lados: e, d, c (centro); 'a' leva o texto para o alto; 'f' é o canto de baixo, à direita. */
window.FFCreditos = (() => {
  // Os mesmos itens da tela de Créditos do título, um por vitral. Em cada nome: 'ferramenta|dono' ou 'ferramenta|dono|owner'.
  const CARTELAS = [
    [3.0, 16.6, 'c nome', null, ['Rafael Bacellar'], ['Criação, roteiro, design, arte, trilha e direção', 'Creation, writing, design, art, music and direction']],
    // Airgeád
    [23.0, 37.6, 'c', ['Programação', 'Programming'], ['Claude Code|Anthropic', 'three.js|Ricardo Cabello e colaboradores, MIT|Ricardo Cabello and contributors, MIT']],
    // Nemet
    [42.4, 57.0, 'c', ['Imagens', 'Images'], ['ChatGPT|OpenAI', 'Gemini|Google', 'Codixel|mankidev, MIT', 'Pixelcore|Shikhar']],
    // Fiódhor
    [67.6, 78.4, 'c', ['Efeitos', 'Effects'], ['PixelFX|Patch, Hugo Duprez, MIT', 'Sprite Fusion|Hugo Duprez, MIT']],
    [84.0, 90.4, 'f musica', ['Música', 'Music'], ['Tuitarìgh'], ['Cai, meu rei', 'Fall, my king']],
    [91.2, 100.6, 'f', ['Vozes e sons', 'Voices and sound'], ['Gemini TTS|Google', 'ACE-Step|voz cantada por IA, MIT|AI singing voice, MIT', 'FFmpeg', 'Nosferatu thunderclap|Richard Humphries, CC BY 4.0']],
    // Gileád
    [108.8, 118.6, 'c', ['Ícones', 'Icons'], ['game-icons.net|Lorc, Delapouite, Sbed e outros, CC BY 3.0|Lorc, Delapouite, Sbed and others, CC BY 3.0']],
    // Iomadh
    [122.4, 131.8, 'a c', ['Fontes', 'Fonts'], ['Alegreya', 'Alegreya SC'], ['Juan Pablo del Peral, Huerta Tipográfica, SIL OFL', 'Juan Pablo del Peral, Huerta Tipográfica, SIL OFL']],
    // Morgwang passa sem nome nenhum por cima.
    // A banda volta e a galeria inteira passa: agradecimentos. Depois deles, a queda de Éhrein fecha o vídeo sem texto.
    [161.7, 168.7, 'c', ['Com gratidão a quem compartilhou o próprio trabalho', 'With gratitude to those who shared their work']],
    [170.1, 179.1, 'c', null, ['mankidev', 'Patch', 'Hugo Duprez', 'Shikhar', 'Ricardo Cabello', 'Benji Taylor']],
    [180.5, 189.5, 'c', null, ['Lorc', 'Delapouite', 'Sbed', 'Zeromancer', 'Guard13007', 'Willdabeast']],
    [190.9, 199.9, 'c', null, ['Juan Pablo del Peral', 'Richard Humphries', 'Jakub Krehel', 'NopiA']],
    [205.7, 217.7, 'c', ['E a você, que chegou até aqui', 'And to you, for coming this far']],
  ];
  const css = document.createElement('style');
  css.textContent = `#veu-final{position:absolute;inset:0;z-index:59;background:#000;opacity:0}
#cutscene #creditos{opacity:0;transition:opacity .35s linear}#cutscene.on #creditos{opacity:1}
#creditos{position:absolute;inset:0;pointer-events:none;container-type:size;color:#fff6e2;font-family:'Alegreya',serif;text-align:center}
#creditos section{position:absolute;bottom:9cqh;width:46cqw;padding:7cqh 4cqw 6cqh;box-sizing:border-box;opacity:var(--a);text-wrap:balance;isolation:isolate}
#creditos section{filter:drop-shadow(0 0 .7cqh #0b0610) drop-shadow(0 0 1.3cqh #0b0610c0) drop-shadow(0 0 2cqh #0b0610a0)}
#creditos .e{left:4cqw}#creditos .d{right:4cqw}
#creditos .c{left:14cqw;width:72cqw;bottom:6cqh}
#creditos .f{right:0;width:38cqw;bottom:4.5cqh;padding:4cqh 2cqw 3.4cqh}
#creditos .a{bottom:auto;top:3cqh}
#creditos p,#creditos h2{margin:0;font-weight:400;text-shadow:0 .2cqh .5cqh #000c}#creditos h2 i,#creditos .com,#creditos .papel{text-shadow:0 .1cqh .35cqh #0b0610,0 0 .8cqh #0b0610}
#creditos .papel{font-family:'Alegreya SC','Alegreya',serif;font-size:3.5cqh;line-height:1.2;color:#f3cf86;transform:translateY(calc((1 - var(--p))*1.6cqh))}
#creditos .so .papel{font-size:5.2cqh;color:#fff6e2}
#creditos h2{font-family:'Alegreya',serif;font-weight:500;font-size:8.2cqh;line-height:1.08;margin-top:.8cqh}
#creditos .muitos h2{font-size:5.9cqh;line-height:1.2}
#creditos .papel{font-size:4.4cqh}
#creditos .donos{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:1.4cqh 0}
#creditos h2 i{display:block;font-size:2.9cqh;font-style:normal;font-weight:400;line-height:1.25;color:#f1e6d3}
#creditos .f h2{font-size:5cqh}#creditos .f h2 span{margin:0 1cqw}
#creditos .musica h2{font-size:8.6cqh}#creditos .musica .com{font-size:4.2cqh;margin-top:.6cqh}
#creditos .nome h2{font-size:14.5cqh}
#creditos .nome .com{font-size:4.2cqh}
#creditos h2 span{display:inline-block;white-space:nowrap;opacity:var(--n);filter:blur(calc((1 - var(--n))*.7cqh));transform:translateY(calc((1 - var(--n))*2.4cqh))}
#creditos .muitos h2 span{margin:0 1.6cqw}
#creditos .com{font-size:3.1cqh;line-height:1.3;margin-top:1.3cqh;color:#f1e6d3;opacity:var(--c)}`;
  document.head.append(css);
  const cl = v => Math.max(0, Math.min(1, v)), sai = v => 1 - (1 - cl(v)) ** 3;
  let caixa = null, lista = [], quadro = 0;
  return {
    CARTELAS,
    abrir(pai, lingua, relogio) {
      this.fechar();
      const L = lingua === 'en' ? 1 : 0, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
      caixa = document.createElement('div'); caixa.id = 'creditos'; pai.append(caixa);
      lista = CARTELAS.map(([a, b, lado, papel, nomes, com]) => {
        const el = document.createElement('section'); el.className = lado; el.hidden = true;
        if (papel) { const p = document.createElement('p'); p.className = 'papel'; p.textContent = papel[L]; el.append(p); }
        if (!nomes) el.classList.add('so');
        else {
          const h = document.createElement('h2'); if (nomes.length > 1) el.classList.add('muitos');
          nomes.forEach((n, i) => { const s = document.createElement('span'); const [nome, dono, owner] = n.split('|'); s.textContent = nome; if (dono) { const i = document.createElement('i'); i.textContent = L && owner || dono; s.append(i); h.classList.add('donos'); } h.append(s, ' '); });
          el.append(h);
        }
        if (com) { const c = document.createElement('p'); c.className = 'com'; c.textContent = com[L]; el.append(c); }
        caixa.append(el);
        return { el, a, b, nomes: [...el.querySelectorAll('h2 span')] };
      });
      const passo = () => {
        if (!caixa) return;
        this.em(relogio(), quieto); quadro = requestAnimationFrame(passo);
      };
      passo();
    },
    em(t, quieto) {
      for (const { el, a, b, nomes } of lista) {
        const on = t >= a && t < b; if (el.hidden === on) el.hidden = !on; if (!on) continue;
        const z = t - a, p = quieto ? 1 : sai(z / .9);
        el.style.setProperty('--a', (cl(z / .6) * cl((b - t) / .7)).toFixed(3));
        el.style.setProperty('--p', p.toFixed(3)); el.style.setProperty('--c', cl((z - .9) / .7).toFixed(3));
        nomes.forEach((n, i) => n.style.setProperty('--n', (quieto ? 1 : sai((z - .25 - i * .14) / .9)).toFixed(3)));
      }
    },
    fechar() { cancelAnimationFrame(quadro); caixa?.remove(); caixa = null; lista = []; },
  };
})();
