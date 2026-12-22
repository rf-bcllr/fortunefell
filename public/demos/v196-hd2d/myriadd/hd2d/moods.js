// Clima de luz por lugar. dir aponta PARA a luz; focus = [começa, termina, força do fundo, tilt-shift].
const base = {dir:[-.55,.95,.62], sun:'#ffe2b0', sunK:1.5, sky:'#b9c4ff', skyK:.95, ground:'#a88aa0', groundK:.55, shade:.8,
  fog:'#cdb9e0', fogFar:.3, fogLow:.2, lamps:1.7, hero:.22, heroColor:'#ffd9a0', gloss:0, focus:[120,900,.5,.3], knee:.72, bloom:.55, rays:.35, sunPos:[.2,1.05],
  lift:'#050308', gain:'#fff6ea', sat:1.03, contrast:.1, exposure:1, vig:.26, near:'#1a1128', rock:[.72,.7,.84]};
const M = (o, from=base) => ({...from, ...o});
const indoor = M({sunK:.8, sky:'#a79ad0', skyK:.85, ground:'#a07078', groundK:.5, lamps:1.35, focus:[90,1200,.35,.25], rays:.22, gloss:.34, vig:.32, fogFar:.12, bloom:.7});
const moods = {
  myriadd:M({sun:'#fff0cc', sunK:1.3, sky:'#dbe6ff', skyK:.85, fog:'#dfe6ff', fogFar:.27, near:'#1c1230', air:1.08, lift:'#351350'}),
  gilead:M({sun:'#ffdcc4', sunK:1.7, sky:'#c8c0f0', skyK:.9, ground:'#41489c', fog:'#dba0d4', sunPos:[.82,1.02], dir:[.6,.85,.6], fogFar:.27, lamps:2.7, rock:[.6,.52,1.4], near:'#1d0f36', air:1.4, lift:'#3a1660'}),
  iomadh:M({sun:'#ffd9a0', sunK:1.75, sky:'#e6cfd0', skyK:.8, ground:'#a08078', fog:'#f0a862', fogFar:.28, lamps:2.3, rock:[.86,.55,1.05], near:'#260f1c', air:1.6, rays:.6, sunPos:[.75,1.0], dir:[.65,.8,.6], lift:'#381430'}),
  ehrein:M({sun:'#a9c4ff', sunK:.9, sky:'#b4c0e4', skyK:1.05, ground:'#6a7296', fog:'#7080ac', fogFar:.28, rays:.12, lamps:4.2, rock:[.66,.8,1.2], near:'#0d1428', air:1.95, hero:.4, vig:.36, exposure:1.02, lift:'#141c3c'}),
  castle:M({sun:'#ffdca0', sky:'#d0a8c8'}, indoor), gileadC:M({sun:'#f0c8ff', sky:'#a88ae0'}, indoor), iomadhC:M({sun:'#ffc070', sky:'#c08a78'}, indoor), ehreinC:M({sun:'#b8ccff', sky:'#b0bce0', skyK:.85}, indoor),
  gileadD:M({sun:'#c8a8ff', sunK:1.1, sky:'#b0a0e8', skyK:.8, hero:.45, gloss:.18}, indoor), iomadhD:M({sun:'#ffd890', sunK:1.2, sky:'#d0bc98', skyK:.75, hero:.45, gloss:.05}, indoor), ehreinD:M({sun:'#a8b8ff', sunK:1, sky:'#a4b0dc', skyK:.85, hero:.5, gloss:.2}, indoor),
};
const places = {
  gd:M({sun:'#d9b4ff', sunK:1.35, sky:'#a99ae6', skyK:.8, ground:'#5b3f8c', groundK:.5, hero:.45, lamps:1.35, gloss:.22, fogFar:0, focus:[55,150,.46,.06], bloom:.62, rays:0, dir:[-.55,.5,.85]}, indoor),
  id:M({sun:'#ffcf8a', sunK:1.35, sky:'#c9a58c', skyK:.72, ground:'#7a4a34', groundK:.5, hero:.45, lamps:1.35, gloss:.1, fogFar:0, focus:[55,150,.46,.06], bloom:.6, sat:.9, rays:0, dir:[-.55,.5,.85]}, indoor),
  ed:M({sun:'#aebeff', sunK:1.25, sky:'#98a6dc', skyK:.8, ground:'#444a78', groundK:.5, hero:.45, lamps:1.35, gloss:.26, fogFar:0, focus:[55,150,.46,.06], bloom:.66, rays:0, dir:[-.55,.5,.85]}, indoor),
  mir:M({sun:'#e0c8ff', sunK:1.1, sky:'#c0a8ec', skyK:.95, fog:'#8a5ab8', fogFar:.2, gloss:.2, lamps:2.2, hero:.35, sunPos:[.28,.95]}),
};
export function moodFor(map) { return places[map.id] || moods[map.theme] || (map.outdoor ? base : indoor); }
export {moods, places};
