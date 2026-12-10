// Estatísticas do ato e correspondência de Nemet.
function endingStats151() {
  const chestIds = new Set(Object.values(LEVELS).flatMap(map =>
    map.ents.filter(entity=>entity.type==='stash'&&entity.id).map(entity=>entity.id)));
  const recipes = Object.keys(PALACE_RECIPES).filter(id=>id!=='cloud');
  const home = G.flags.palaceHome;
  const questIds = Object.keys(QUESTS);
  const defeated = !!(G.flags.hollow_king_defeated||G.flags.hollow_king?.result);
  const encountered = G.flags.hollow_king?.encountered;
  const golden = G.flags.goldenNuvelho;
  const nuvelhoResult = golden==='palace' ? TR('Resgatado','Rescued')
    : golden==='executed' ? TR('Executado','Executed')
    : G.flags.goldenNuvelhoSeen ? TR('Encontrado','Encountered')
    : TR('Não encontrado','Not encountered');
  const count = (items,predicate) => [...items].filter(predicate).length+' / '+items.size;
  return [
    ['quest_hunt',TR('Rei Oco','Hollow King'),defeated ? TR('Encontrado e derrotado','Encountered and defeated')
      : encountered ? TR('Encontrado','Encountered') : TR('Sem encontro registrado','No encounter recorded')],
    ['x_star',TR('Ganso dos ovos de ouro','Golden-egg goose'),G.flags.beanStory?.inVault ? TR('Resgatado','Rescued')
      : G.flags.beanStory?.metGoose ? TR('Deixado na nuvem','Left in the cloud') : TR('Não resgatado','Not rescued')],
    ['quest_hunt',TR('Nuvelho de Ouro','Golden Nuvelho'),nuvelhoResult],
    ['t_chest',TR('Baús encontrados','Treasure chests found'),count(chestIds,id=>!!G.flags[id])],
    ['quest_news',TR('Receitas descobertas','Recipes discovered'),count(new Set(recipes),id=>!!(home?.found?.[id]||home?.learned?.[id]))],
    ['quest_hunt',TR('Pedidos concluídos','Requests completed'),count(new Set(questIds),id=>
      G.quests[id]?.state==='done'||(id==='golden_nuvelho_hunt'&&!!golden)||(id==='hollow_king_hunt'&&defeated&&G.quests[id]?.state!=='declined'))],
  ];
}
function ending151(end,leave) {
  const choices=[...end.children];
  const stats=document.createElement('section');
  stats.className='end-stats-151';
  stats.id='end-stats-151';
  stats.innerHTML='<header><h2>'+TR('Estatísticas da partida','Run statistics')+'</h2></header>'+
    '<dl>'+endingStats151().map(([icon,label,value])=>
      '<div>'+arcanaEmblem(icon)+'<dt>'+arcanaEsc(label)+'</dt><dd>'+arcanaEsc(value)+'</dd></div>').join('')+'</dl>';
  end.append(stats);
  function page(showStats) {
    for(const item of choices)item.hidden=showStats;
    stats.hidden=!showStats;
    end.classList.toggle('stats-open-151',showStats);
    Menu.show('',[
      {label:showStats?TR('Ver escolhas','View choices'):TR('Ver estatísticas','View statistics'),icon:'x_compass',act:()=>page(!showStats)},
      {label:TR('Jogar novamente','Play again'),icon:'m_new',act:leave(startNew)},
      {label:TR('Voltar ao título','Back to title'),icon:'m_back',act:leave(openTitle)},
    ]);
    const menu=$('menu');
    menu.classList.add('ending','end-actions-151');
    menu.classList.remove('onTitle','centered');
  }
  page(false);
}

{
  const invitation={
    id:'nemet_coronation',kingdom:'nemet',requires:'podhraic_returned',kind:'invitation',
    title:["Coroação de Be'Nadhyr","The Coronation of Be'Nadhyr"],
    sender:['Corte Real de Nemet','Royal Court of Nemet'],
    text:[
      "À Sua Majestade Idhrí, rei de Myriadd. A Corte Real de Nemet tem a honra de convidá-lo à coroação de Be'Nadhyr. Pedimos que faça chegar sua resposta por meio da Chancelaria.",
      "To His Majesty Idhrí, King of Myriadd. The Royal Court of Nemet has the honour of inviting you to the coronation of Be'Nadhyr. We ask that you send your reply through the Chancellery.",
    ],
  };
  const echoIndex=CHANCELLERY_LETTERS.findIndex(letter=>letter.id==='echo_record');
  if(echoIndex<0)throw Error('A carta dos Ecos não está na base.');
  CHANCELLERY_LETTERS.splice(echoIndex,1,invitation);
  const approval={accept:5,decline:-3};

  function invitationPage() {
    const state=chanceryData().letters[invitation.id];
    const brand=artPreview151?'<img class="nemet-seal-151" src="ff151/selo-nemet.png" width="76" height="76" alt="">'
      : arcanaEmblem(ARCANA_REALM_ICON.nemet);
    const status=state==='attended'?TR('Convite aceito','Invitation accepted')
      : state==='discarded'?TR('Convite recusado','Invitation declined')
      : TR('Aceitar +5 · Recusar −3 de aprovação em Nemet','Accept +5 · Decline −3 approval in Nemet');
    return '<article class="nemet-invitation-151'+(artPreview151?' illustrated-151':'')+'">'+brand+
      '<header><div>'+arcanaEsc(TR(...invitation.sender))+'</div><h3>'+arcanaEsc(TR(...invitation.title))+'</h3></header>'+
      '<p>'+arcanaEsc(TR(...invitation.text))+'</p><footer>'+arcanaEsc(status)+'</footer></article>';
  }

  const oldLetter=chancelleryLetter;
  chancelleryLetter=function*(letter,data) {
    if(letter!==invitation)return yield* oldLetter(letter,data);
    const state=data.letters[letter.id];
    const answered=state==='attended'||state==='discarded';
    let answer=-1;
    const options=answered?[['Voltar','Go back']]:[
      ['Aceitar o convite','Accept the invitation'],
      ['Recusar o convite','Decline the invitation'],
      ['Responder depois','Reply later'],
    ];
    if(!answered&&state!=='read'){
      data.letters[letter.id]='read';
      saveGame();
    }
    Menu.show(TR(...letter.title),options.map(([pt,en],index)=>({
      label:TR(pt,en),act(){answer=index;Menu.close();},
    })),{sub:'',arcanaPanel:invitationPage()});
    $('menu').classList.add('letterView','nemet-letter-151');
    yield ()=>!Menu.active;
    $('menu').classList.remove('letterView','nemet-letter-151');
    if(answered||answer<0||answer>1)return;
    const accepted=answer===0;
    data.letters[letter.id]=accepted?'attended':'discarded';
    approvalChange('nemet',accepted?approval.accept:approval.decline,accepted
      ? ['Convite da coroação aceito','Coronation invitation accepted']
      : ['Convite da coroação recusado','Coronation invitation declined']);
  };

  courtTopics.queen.push([
    ['De onde vêm os Ecos?','Where do the Echoes come from?'],
    ['Dizem que os Ecos são reis do passado, de quando ainda eram homens que reinavam em Gileád.',
      'They say the Echoes are kings of old, from the days when men still ruled Gileád.'],
  ]);
  Talk.gileadCourtier=function*(){
    yield* sayAt148(0,'gileadCourtier','Na corte de Niobhán, uma testemunha fala antes de uma carta receber o selo. O que ouvimos hoje há de ficar nos Arquivos amanhã.',
      'In Niobhán’s court, a witness speaks before the letter is sealed. What we hear today will sit in the Archives tomorrow.');
    yield* sayAt148(1,'gileadCourtier','A Oráculo de Gileád tem cabelos brancos. Dizem que ela é uma elfa, mas eu nunca cheguei a ver as orelhas.',
      'The Oracle of Gileád has white hair. They say she is an elf, but I’ve never actually seen her ears.');
  };
}
