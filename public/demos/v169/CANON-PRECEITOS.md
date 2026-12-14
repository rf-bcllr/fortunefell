# Os Sete Preceitos da Fortuna — canon

A Fé da Roda da Fortuna não é teísta. Os preceitos são aspirações, bênçãos e votos de boa fortuna, não promessas de intervenção divina, e não têm efeito de jogo. Cada um se liga a uma das sete propriedades da existência que os Anéis da Fortuna representam. Os sete Santuários da Fortuna levam o nome deles.

"Santuários da Fortuna" / "Shrines of Fortune" continua valendo para os sete em conjunto.

## Santuários

| Reino | Ressonância | Português | Inglês | Na demo |
|---|---|---|---|---|
| Airgeád | Matéria | Santuário da Fortuna Imperecível | Shrine of Imperishable Fortune | não |
| Iomadh | Percepção | Santuário da Fortuna Desvelada | Shrine of Unveiled Fortune | sim |
| Nemet | Energia | Santuário da Fortuna Infinita | Shrine of Infinite Fortune | não |
| Fiódhor | Espaço | Santuário da Fortuna Ubíqua | Shrine of Ubiquitous Fortune | não |
| Morgwang | Dimensionalidade | Santuário da Fortuna Transcendente | Shrine of Transcendent Fortune | não |
| Éhrein | Gravidade | Santuário da Fortuna Irrestrita | Shrine of Boundless Fortune | sim |
| Gileád | Tempo | Santuário da Fortuna Atemporal | Shrine of Timeless Fortune | sim |

No código: `SHRINES_FORTUNE` em `myriadd/jogo-d6ca5ca280fb.js` (antes de `ZONES`) guarda os sete, com ressonância, nome e preceito em PT e EN.

## Os preceitos

| # | Preceito | Reino | Texto de referência |
|---|---|---|---|
| I | Fortuna Imperecível · Imperishable Fortune | Airgeád | Que tua Fortuna jamais pereça, ainda que tudo aquilo que possuas se converta em pó. · May your Fortune never perish, even if all you possess crumbles to dust. |
| II | Fortuna Desvelada · Unveiled Fortune | Iomadh | Que tua Fortuna jamais te seja ocultada pelos véus daquilo que teus olhos não podem ver. · May your Fortune never be concealed behind the veils of what your eyes cannot see. |
| III | Fortuna Infinita · Infinite Fortune | Nemet | Que tua Fortuna jamais se esgote, ainda que se extingam todas as forças que movem o mundo. · May your Fortune never run dry, even when every force that moves the world has faded. |
| IV | Fortuna Ubíqua · Ubiquitous Fortune | Fiódhor | Que tua Fortuna esteja contigo, não importa a distância que percorras ou o caminho que escolhas. · May your Fortune be with you, no matter how far you wander or which path you choose. |
| V | Fortuna Transcendente · Transcendent Fortune | Morgwang | Que tua Fortuna transcenda os limites da realidade que conheces. · May your Fortune transcend the boundaries of the reality you know. |
| VI | Fortuna Irrestrita · Boundless Fortune | Éhrein | Que tua Fortuna jamais se curve ao peso das forças que te aprisionam. · May your Fortune never bow beneath the weight of the forces that bind you. |
| VII | Fortuna Atemporal · Timeless Fortune | Gileád | Que tua Fortuna não pertença ao ontem, ao hoje ou ao amanhã, mas perdure para além do tempo. · May your Fortune belong neither to yesterday, today, nor tomorrow, but endure beyond time itself. |

Bênçãos curtas: "Que tua Fortuna seja imperecível / desvelada / infinita / ubíqua / transcendente / irrestrita / atemporal." Bênção tradicional: "Que a Roda gire a teu favor." / "May the Wheel turn in your favor."

As bênçãos usam "tu", como fórmula ritual. Na conversa, o Arauto continua tratando Idhrí por "Majestade" ou "jovem rei".

## O Arauto da Fortuna na demo

Ele aparece nos jardins do palácio de Myriadd, na Praça do Povo (Iomadh) e na Vila Murada (Éhrein).

- **Primeiro encontro**, onde for: apresentação e "a Roda nos ensina sete maneiras de desejá-la".
- **Iomadh**: depois do convite para rezar, o preceito da Fortuna Desvelada. Depois do anel de Percepção: "o mundo parece maior ou menor do que antes?".
- **Gileád**: ele não aparece lá. O preceito da Fortuna Atemporal vem no primeiro encontro depois do anel de Tempo, em qualquer lugar.
- **Éhrein**: o preceito da Fortuna Irrestrita. Se Idhrí já o viu em outro lugar, antes vem a surpresa "Você outra vez? Como chegou aqui tão depressa?". Ela acontece uma vez só, e só em Éhrein, qualquer que tenha sido a ordem de Gileád e Iomadh.
- **Conversa comum** ("Conversar sobre a Fortuna"): uma fala por vez, em ordem e sem repetir entre os reinos. Os preceitos de Airgeád, Nemet, Fiódhor e Morgwang aparecem entremeados com as falas antigas dele.
- **Despedida**: uma bênção. A do preceito do lugar vem primeiro; depois, só preceitos que Idhrí já ouviu e a bênção tradicional, nunca a mesma duas vezes seguidas.

Flags novas: `priest_tenet_iomadh`, `priest_tenet_ehrein`, `priest_tenet_gilead`, `priest_surprise`, `priest_perception`, `priest_place_iomadh`, `priest_place_ehrein`, `priest_talk_n`, `priest_heard`, `priest_blessings`, `priest_last_blessing`. Nenhuma flag, id de mapa ou rota existente mudou.
