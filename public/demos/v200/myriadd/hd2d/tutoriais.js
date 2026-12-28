// Tutoriais: gravação curta da mecânica, três passos e a tecla certa. O jogo para enquanto a tela está aberta.
// Abrem sozinhos uma vez: na primeira placa da mecânica (sign) ou quando o jogo os pede (Oficina, borda, guardião).
// Depois, [E] na mesma placa ou Tutoriais, no menu de pausa, mostra de novo.
window.FFTutorial = (() => {
  const LIST = {
    estatua: { sign: 's_aim', title: ['Dourar e quebrar', 'Gild and break'],
      steps: () => [
        ['Acerte o inimigo até ele ficar todo dourado e virar estátua.', 'Hit the enemy until it is fully gilded and turns to a statue.'],
        ['A barra dourada mostra quanto tempo falta para ele despertar.', 'The gold bar shows how long you have before it wakes.'],
        ['Quebre a estátua com [C] ou o [Botão direito]. O golpe rende mais ouro que as flechas.', 'Break the statue with [C] or [Right click]. A strike earns more gold than arrows.']] },
    borda: { title: ['Agarrar a borda', 'Grab a ledge'],
      steps: () => [
        ['Salte na direção de uma borda. Idhrí se agarra sozinho.', 'Jump towards a ledge. Idhrí grabs it on his own.'],
        ['Aperte [Espaço] para subir ou [↓] para soltar.', 'Press [Space] to climb or [↓] to let go.'],
        ['Ele aguenta menos de meio segundo. A Garra de Ferro, na Oficina, aumenta esse tempo.', 'He holds on for less than half a second. Iron Grip, at the Workshop, makes it longer.']] },
    tempo: { sign: 's_t1', title: ['Suspender um objeto', 'Suspend an object'],
      steps: k => [
        [`Escolha o Anel do Tempo com ${k('tempo')}.`, `Pick the Ring of Time with ${k('tempo')}.`],
        ['Mire no pêndulo e atire quando ele estiver no alto.', 'Aim at the pendulum and fire when it is up high.'],
        ['Ele fica parado por 6 segundos. Passe por baixo.', 'It stays still for 6 seconds. Pass underneath.']] },
    percepcao: { sign: 's_p1', title: ['Revelar o que está oculto', 'Reveal what is hidden'],
      steps: k => [
        [`Escolha o Anel da Percepção com ${k('perc')}.`, `Pick the Ring of Perception with ${k('perc')}.`],
        ['Atire no vazio. As plataformas dentro do círculo ficam sólidas.', 'Fire into the void. Platforms inside the circle turn solid.'],
        ['Atravesse antes que o círculo suma, porque elas somem junto.', 'Cross before the circle fades, because they fade with it.']] },
    juntos: { sign: 's_e1', title: ['Usar os dois anéis', 'Use both rings'],
      steps: k => [
        [`Revele a ponte com a Percepção, ${k('perc')}.`, `Reveal the bridge with Perception, ${k('perc')}.`],
        [`Troque para o Tempo com ${k('tempo')} e acerte o fragmento que cai.`, `Switch to Time with ${k('tempo')} and hit the falling fragment.`],
        ['Suspenso, ele vira apoio para chegar ao outro lado.', 'Once suspended, it gives you a foothold to reach the other side.']] },
    guardiao: { title: ['Avisos dos guardiões', 'Guardian warnings'],
      steps: () => [
        ['Antes de cada golpe, um aro ou uma seta aparece na arena.', 'Before each blow, a ring or an arrow appears in the arena.'],
        ['O aro marca onde o golpe cai. A seta mostra para onde ele vai.', 'The ring marks where the blow lands. The arrow shows where it is heading.'],
        ['Saia da marca e ataque enquanto o guardião se recompõe.', 'Leave the mark and attack while the guardian recovers.']] },
    investida: { up: 'dash', title: ['Investida', 'Dash'],
      steps: () => [
        ['Segure a direção para onde quer ir.', 'Hold the direction you want to go.'],
        ['Toque [Shift] duas vezes seguidas.', 'Tap [Shift] twice in a row.'],
        ['Mantenha [Shift] apertado depois da investida para continuar correndo.', 'Keep [Shift] held after the dash to go on running.']] },
    pisada: { up: 'stomp', title: ['Pisada', 'Stomp'],
      steps: () => [
        ['Salte e caia em cima de um inimigo comum.', 'Jump and land on top of a common enemy.'],
        ['A queda fere o inimigo, e Idhrí quica de volta para o alto.', 'The landing hurts the enemy, and Idhrí bounces back up.'],
        ['Guardiões e o Rei Oco não sentem a Pisada.', 'Guardians and the Hollow King are not affected by Stomp.']] },
    tunada: { up: 'dashTune', title: ['Investida Tunada', 'Resonant Dash'],
      steps: k => [
        ['Escolha um anel antes de dar a investida.', 'Pick a ring before you dash.'],
        ['Com o Tempo, tudo o que você atravessa fica paralisado.', 'With Time, everything you dash through freezes.'],
        ['Com a Percepção, o trajeto revela o que está oculto.', 'With Perception, your path reveals what is hidden.']] },
  };
  const bySign = {}, byUpgrade = {};
  for (const [id, t] of Object.entries(LIST)) { if (t.sign) bySign[t.sign] = id; if (t.up) byUpgrade[t.up] = id; }
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let el = null, wait = 0, after = null;
  const api = {
    active: false,
    ids: Object.keys(LIST),
    title: (id, lang) => LIST[id].title[lang === 'en' ? 1 : 0],
    open(id, { lang, key, done }) {
      const t = LIST[id], T = p => p[lang === 'en' ? 1 : 0], tx = window.FFTeclas.html, file = 'tutoriais/' + id;
      this.close();
      after = done || null;
      el = document.createElement('section');
      el.id = 'tutorial'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', T(t.title));
      el.innerHTML = `<div class="tut"><video muted loop playsinline ${still.matches ? '' : 'autoplay'} poster="${file}.webp" src="${file}.mp4"></video>` +
        `<div class="tut-texto"><h2>${T(t.title)}</h2><ol>${t.steps(key).map(s => `<li>${tx(T(s))}</li>`).join('')}</ol></div></div>` +
        `<button type="button" class="tut-sair">${tx(done ? T(['[E] Voltar', '[E] Back']) : T(['[E] Continuar', '[E] Continue']))}</button>`;
      el.querySelector('button').addEventListener('click', () => this.close());
      document.getElementById('stage').append(el);
      if (!still.matches) el.querySelector('video').play?.().catch(() => {});
      this.active = true; wait = 20; // um toque dado no susto não fecha a tela
    },
    close() { const f = after; after = null; el?.remove(); el = null; this.active = false; f?.(); },
    // devolve true enquanto a tela segura o jogo
    update(I) {
      if (!this.active) return false;
      if (wait > 0) wait--;
      else if (['interact', 'jump', 'pause'].some(k => I.pressed(k))) this.close();
      I.flush();
      return true;
    },
    of: sign => bySign[sign],
    ofUpgrade: k => byUpgrade[k],
  };
  return api;
})();
