let vaultEpilogueOpening152 = false;

async function vaultEpilogue152(end, leave, returnToStats) {
  if (vaultEpilogueOpening152 || $('vault-epilogue-152')) return;
  vaultEpilogueOpening152 = true;
  const hair = artHairState(G.rings.slice(0, 2));
  const orangeStreak = hair === 'idhri_ov' || (!hair && G.route.first === 'iomadh');
  const files = [[orangeStreak ? 'cofre-ov.webp' : 'cofre-vo.webp', 'vault-plate-152']];
  if (G.flags.goldenNuvelho === 'palace') files.push(['nuvelho.webp', 'vault-nuvelho-152']);
  if (G.flags.beanStory?.inVault) files.push(['ganso-e-harpa.webp', 'vault-goose-152']);

  const scene = document.createElement('section');
  scene.id = 'vault-epilogue-152';
  scene.setAttribute('aria-label', TR('Epílogo no Cofre Real de Myriadd', 'Epilogue in the Royal Vault of Myriadd'));
  for (const [file, style] of files) {
    const img = document.createElement('img');
    img.src = 'ff152/' + file;
    img.className = style;
    img.alt = '';
    scene.appendChild(img);
  }
  const portrait = new Image();
  portrait.src = 'ff152/irlyn-rainha.webp';
  portrait.alt = '';
  try {
    await Promise.all([...scene.children, portrait].map(image => image.decode()));
  } catch (error) {
    console.warn('Não foi possível abrir a cena do cofre.', error);
    vaultEpilogueOpening152 = false;
    caption(TR('Cena do cofre indisponível', 'Vault scene unavailable'), 180);
    return;
  }
  vaultEpilogueOpening152 = false;
  if (!end.isConnected || G.state !== 'end' || !end.classList.contains('stats-open-151')) return;

  const previousSong = Snd.want ?? Snd.song;
  Menu.close();
  end.hidden = true;
  $('stage').appendChild(scene);
  Snd.music(null);
  const music = new Audio('ff150/harpa.mp3');
  music.volume = .54;
  music.preload = 'auto';
  if (G.opts.sound) music.play().catch(() => {});

  const lineAt = setTimeout(() => {
    if (!scene.isConnected) return;
    Dlg.open('inys', TR('Sinto sua falta, meu irmão.', 'I miss you, brother.'), 'normal', {
      portrait,
      anchor: { x: .257, y: .345, feet: .93 },
      onClose: showActions,
    });
  }, 3100);

  function showActions() {
    if (!scene.isConnected || G.state !== 'end') return;
    Menu.show('', [
      {label: TR('Voltar às estatísticas','Back to statistics'), icon: 'x_compass', act: close(returnToStats, true)},
      {label: TR('Jogar novamente','Play again'), icon: 'm_new', act: close(leave(startNew))},
      {label: TR('Voltar ao título','Back to title'), icon: 'm_back', act: close(leave(openTitle))},
    ]);
    const menu = $('menu');
    menu.classList.add('ending', 'end-actions-151');
    menu.classList.remove('onTitle', 'centered');
  }

  function close(action, restoreSong=false) {
    return () => {
      clearTimeout(lineAt);
      scene.remove();
      if (Dlg.speechPresentation?.portrait === portrait) Dlg.close();
      music.pause();
      end.hidden = false;
      if (restoreSong) Snd.music(previousSong);
      action();
    };
  }
}
