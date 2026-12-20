# Proposta de narrativa: v190 nova (19/12/2026)

**Implementado no jogo em 20/12/2026** (`jogo-v190.js?v=sel02`). Onde a seção 3 abaixo fala de pombo no açude, vale a versão nova logo a seguir. Todos os fatos vêm da Bíblia v1.4 (parte pública). A trama do espião é ideia do Rafa. Só falam português arcaico os personagens de Éhrein.

## 0. Trama da carta (versão do Rafa, a que está no jogo)

- O bobo de Éhrein escreve relatórios sobre Pódhraic "a quem vê adiante" (Seyrín, nunca dito) e os manda pelo mensageiro da corte.
- O mensageiro serve Pódhraic em segredo: entrega a ele as cartas do bobo. Pódhraic leva uma no bolso e a deixa cair ao sair correndo do rio Jormadhra; o guarda de Iomadh a encontra e entrega a Idhrí.
- Enquanto Idhrí tem a carta, a roda de Pódhraic ganha "Reler a carta sem selo" (quantas vezes quiser) e "Mostrar a carta a Pódhraic". Ao mostrar, ele diz que é uma brincadeira antiga entre bobos, desconversa e fica com a carta. As duas opções somem.
- Pistas espalhadas, todas indiretas:
  - Mensageiro: "Quando o chanceler de Myriadd vinha à corte, era eu quem lhe levava as cartas à ponte. Pagava-me sempre mais do que valia o serviço."
  - Bobo (depois da carta): mandou versos a uma amiga pelo mensageiro e nunca chegaram; "mas o mensageiro anda bem calçado de há pouco".
  - Oráculo (depois da carta): "Há muito não me chega nenhuma… das que me interessam."

## 1. Por que as falas de Írlyn somem (bug encontrado)

As reações de Írlyn às decisões da Chancelaria já existem no código: `courtReactions.inys` em `jogo-v190.js:16221`, para couros, rio, arquivos e cães da charneca. Elas nunca aparecem porque `npcMainDialogueIsPending('inys')` sempre devolve `true` (`jogo-v190.js:16401`). Com isso, o invólucro de conversa pula o ramo das reações e vai direto para a conversa da carruagem. O marcador de "novidade" acende sobre ela e não leva a lugar nenhum.

Correção proposta: a nova `Talk.inys` toca primeiro todas as reações não lidas e depois abre uma **roda de diálogo**:
- Ver o boneco na carruagem (a cena atual).
- "O que você acha do Pódhraic?": "Ele faz uma voz diferente para cada carta! E nunca tira a máscara, nem para comer bolo. Perguntei se coça. Ele disse que só coça quando alguém mente perto dele."
- "Você tem medo da sombra?": "Um pouquinho. A babá disse que era um pássaro grande demais. Eu desenhei ele, quer ver? Desenhei sem cara, porque ninguém sabe a cara dele."
- "Para onde foi o vovô?": "A babá diz que o vovô Dwythrí cansou de ser rei e foi morar longe, onde ninguém pede nada para ele."
- Até daqui a pouco, Írlyn.

Comentários novos de Írlyn sobre as cartas que ainda não têm reação:
- Nuvelho de Ouro: "Um carneiro de ouro comendo nuvem! Se ele for bonzinho, pode morar no meu quarto?"
- Telhados dos armazéns: "Agora o algodão-nuvem não vai mais ficar molhado. Algodão molhado parece sopa."
- Última travessia (Éhrein): "Lanternas na ponte? Assim ninguém se perde no escuro. Eu tenho medo do escuro, mas só um pouco."
- Coroação em Nemet (aceita ou recusada): "O rei de Nemet tem nove anos? Quase a minha idade! Coitado, vai ter que ouvir súdito o dia inteiro."
- Tributo da audiência: comentário conforme `G.flags.petition` (1 perdoou, 2 adiou, 3 manteve e mandou grãos).

## 2. A sombra sobre a ponte: mais contexto

Bíblia: só se fala de uma silhueta alada, nunca do nome nem da aparência inteira. Correm rumores de Besta Celestial. Ninguém vivo viu os Adhara.
- Soldado no Mirante (`:5281`): "Quem estava na praça viu uma sombra de asas abertas passar sobre a ponte, maior que qualquer ave. Logo depois o arco-íris apagou, de uma ponta à outra."
- Guardião das pontes, fala nova: "Eu estava na cabeceira. Primeiro veio um frio de doer os dentes, depois a sombra, depois a ponte foi se apagando como vela. Não vi a cara do bicho. Nem quero ver."
- Cortesão A, fala nova: "Uns juram que era uma Besta Celestial. Minha avó dizia que as bestas morreram junto com as ilhas antigas."
- Arquivista de Gileád, fala nova: "As crônicas falam dos Adhara, o povo alado das ilhas que caíram. Ninguém vivo viu um. Ainda assim, todos que viram a sombra me perguntam por eles."
- Pescador de Éhrein, fala nova: "Ao cair a ponte, vi passar uma sombra de grandes asas sobre o mar de nuvens. Pareceu-me ave, mas ave nenhuma tapa o sol assim."

## 3. A carta interceptada (o espião em Éhrein)

Ela substitui a carta atual "sem selo", que fala demais: entrega que a máscara observa e que alguém a deu a Pódhraic.

- Como a carta chega: o guarda de Iomadh no rio diz: "Majestade! A tempestade derrubou um pombo-correio no açude do moinho. Não é de Iomadh, e o Conselho manda abrir o que cai sem selo nas nossas águas. A carta fala do seu chanceler. Achei melhor que o senhor a lesse."
- Título: "Carta interceptada". Remetente: "Sem nome". Destinatário: "A quem vê adiante".
- Texto, em português arcaico porque quem escreve é de Éhrein: "Tornou o chanceler de Myriadd à corte de el-rei Lúgham, e com ele a máscara. Não a tirou à mesa, nem quando o vinho correu, nem quando lhe fiz a velha graça do tempo em que ambos vivíamos de graças. Riu, mas riu só com a metade que se vê. A outra metade olhava a sala como quem conta as pessoas. A mecha branca está mais larga que na visita passada. Perguntei-lhe se era a idade; respondeu que era o tempo. Mas o tempo não embranquece uma mecha só. Tornarei a escrever quando ele tornar. Queimai esta, como as outras."
- No lugar da assinatura: *um guizo desenhado a tinta.*
- Idhrí, depois de ler: "Quem escreveu conhece Pódhraic de muito antes da Chancelaria. E não escreve para ele. Vou guardar esta carta."

Alusões espalhadas, sem dizer nada explícito:
- Bobo de Éhrein, em tópicos novos de conversa:
  - "Também eu uso máscara, Majestade. A minha ri. A dele… a dele olha."
  - Depois que Idhrí acha a carta: "Perdi um pombo na tempestade. Levava versos, maus versos. Não vos aflijais se não chegarem."
- Oráculo de Gileád, depois da carta: "Perdeu-se algo meu entre Éhrein e aqui. Se o encontrar, não precisa devolver: já sei o que dizia."

## 4. Pódhraic falando como chanceler (`chancellorRealmNotes`, `:16454`)

- **Gileád:** "O trono de Gileád passa de mãe para filha. Os homens servem na guarda, nos arquivos e no exército, nunca na coroa. Niobhán, a atual, é chamada de Esfinge, e com razão: em anos de cartas, nunca li nela uma palavra a mais. Ouve a Oráculo como quem ouve a si mesma. Dizem que a Oráculo anterior abandonou a corte e foi viver nas charnecas de Éhrein. Gileád não escreveu uma linha sobre isso, o que em Gileád já é uma confissão."
- **Iomadh:** "Iomadh não gosta que a chamem de reino. É de todos os povos, com governantes eleitos e uma mesa onde Fiadhra, Dvernara, Dwynara e Aelvara votam com o mesmo peso. A'Maídhe lidera: ouve mais do que fala, e quando fala o conselho já concordou. Fui às eleições como observador. Voltei com três cartas e uma dor de cabeça."
- **Éhrein:** "O Reino das Glórias Esquecidas: fortalezas grandes demais para quem ainda as habita, chuva o ano inteiro e uma corte que fala como no tempo de Mhoirín. Lúgham é justo, e por isso lento: pesa tudo naquela balança que seu pai lhe levou. Llewlás, o Leão Azul, é caçador e querido do povo. Llúpin vive nos livros. É a única corte que ainda mantém um bobo. Tenho… afeição pela tradição."
- **Airgeád:** "Airgeád é dos Dvernara: forja, vapor e orgulho. O rei Halberk governa as forjas com pontualidade. São eles que constroem os Guardiões dos Santuários, mas a Mística que os anima vem dos Aelvara, e as duas cortes discutem há séculos de quem é o mérito. Halberd veio de lá. Não fala da família. Eu não pergunto."
- **Nemet:** "Nemet já foi verde. Os Aelvara gastaram a Mística como quem gasta água em ano de seca, e o deserto veio cobrar. Hoje vivem numa cidade-torre de Mythril, captando cada gota. O rei, Be'Nadyr, tem nove anos e gosta da Mística mais do que ela gosta dele. Quem governa de fato é a rainha-mãe, Be'Nadhwen, devota fervorosa da Fé da Roda."
- **Fiódhor:** "Fiódhor é dos Fiadhra, e sua realeza vem de animais mágicos. Lembram com orgulho de Aineangach, o Cervo Branco, que os libertou quando outros povos, Mhóira inclusive, os tratavam como servos. Por isso o seu sobrenome, Majestade, lá não abre portas. Os híbridos pedem reconhecimento; um deles, que chamam de Unicórnio, diz descender do Cervo Branco. O sumo-sacerdote Teachtál não acha graça nenhuma."
- **Morgwang:** "Os Morghara vivem em cidades submersas no mar da própria ilha e quase não recebem visitas. A rainha Naffanúa responde às cartas com meses de atraso e sempre com elegância. A ponte está selada; com eles, nem se nota a diferença."
- Tópico novo, **a máscara**: "Esta? Presente antigo. A mecha branca? Vaidade, Majestade. Todo chanceler precisa de um detalhe que distraia o interlocutor."

## 5. Correção de grafia

A carta de coroação escreve "Be'Nadhyr" (`:25464`). O cânone é **Be'Nadyr**.
