// Clima de luz por lugar. dir aponta PARA a luz; focus = [começa, termina, força do fundo, tilt-shift].
const base = {dir:[-.55,.95,.62], sun:'#ffe2b0', sunK:1.5, sky:'#b9c4ff', skyK:.95, ground:'#a88aa0', groundK:.55, shade:.86,
  fog:'#cdb9e0', fogFar:1.1, fogLow:.2, lamps:1.7, hero:.22, heroColor:'#ffd9a0', gloss:0, focus:[80,700,.8,.55], knee:.72, bloom:.55, rays:.35, sunPos:[.2,1.05],
  lift:'#1a0f2a', gain:'#fff6ea', sat:1.02, contrast:.5, exposure:1.05, vig:.55, near:'#0b0612'};
const M = (o, from=base) => ({...from, ...o});
const indoor = M({sunK:.8, sky:'#a79ad0', skyK:.85, ground:'#a07078', groundK:.5, lamps:2.3, focus:[60,1100,.42,.45], rays:.22, gloss:.34, vig:.72, fogFar:.35, bloom:.7});
const moods = {
  myriadd:M({sun:'#fff0cc', sunK:1.3, sky:'#dbe6ff', skyK:.85, fog:'#dfe6ff', fogFar:.5}),
  gilead:M({sun:'#ffdcc4', sunK:1.7, sky:'#c8c0f0', skyK:.9, ground:'#5a3a90', fog:'#c59be8', sunPos:[.82,1.02], dir:[.6,.85,.6], fogFar:.7}),
  iomadh:M({sun:'#ffd9a0', sunK:1.75, sky:'#e6cfd0', skyK:.8, ground:'#a08078', fog:'#f0a862', fogFar:.8, rays:.6, sunPos:[.75,1.0], dir:[.65,.8,.6]}),
  ehrein:M({sun:'#a9c4ff', sunK:.9, sky:'#b4c0e4', skyK:1.05, ground:'#6a7296', fog:'#7080ac', fogFar:.9, rays:.12, lamps:3.2, hero:.4, vig:.72, exposure:1.12}),
  castle:M({sun:'#ffdca0', sky:'#d0a8c8'}, indoor), gileadC:M({sun:'#f0c8ff', sky:'#a88ae0'}, indoor), iomadhC:M({sun:'#ffc070', sky:'#c08a78'}, indoor), ehreinC:M({sun:'#b8ccff', sky:'#b0bce0', skyK:.85}, indoor),
  gileadD:M({sun:'#c8a8ff', sunK:1.1, sky:'#b0a0e8', skyK:.8, hero:.45, gloss:.18}, indoor), iomadhD:M({sun:'#ffd890', sunK:1.2, sky:'#d0bc98', skyK:.75, hero:.45, gloss:.05}, indoor), ehreinD:M({sun:'#a8b8ff', sunK:1, sky:'#a4b0dc', skyK:.85, hero:.5, gloss:.2}, indoor),
};
const places = {
  mir:M({sun:'#e0c8ff', sunK:1.1, sky:'#c0a8ec', skyK:.95, fog:'#8a5ab8', fogFar:.5, gloss:.2, lamps:2.2, hero:.35, sunPos:[.28,.95]}),
};
export function moodFor(map) { return places[map.id] || moods[map.theme] || (map.outdoor ? base : indoor); }
export {moods, places};
