// Trilha: cada faixa é um arquivo próprio, baixado só quando toca pela primeira vez.
(()=>{
const snd=window.__ff.Snd, game=window.__ff.G, tracks=Object.fromEntries(["title","gilead","iomadh","ehrein","court","history","tension","shadow","ring","bridge","fall","myriadd_palace","myriadd_out","gilead_wild","gilead_shrine","oracle","boss_gilead","iomadh_wild","iomadh_shrine","boss_iomadh","ehrein_wild","ehrein_shrine","boss_ehrein"].map(k=>[k,'musica/'+k+'.mp3?v=1']));
const original=snd.tickMusic.bind(snd), failed=new Set(), voices={};
// v118: troca de trilha com crossfade de 1,4 s; cada faixa volta de onde parou.
const FADE=1.4;
let key, cur=null;
// Shared early reflections. Keep bass and foreground cues centered.
let space;
function musicSpace(c) {
  if (space) return space;
  const send=c.createBiquadFilter();
  send.type='highpass';send.frequency.value=240;
  const damp=c.createBiquadFilter();
  damp.type='lowpass';damp.frequency.value=4900;send.connect(damp);
  for (const [seconds,pan,level] of [[.021,-.68,.105],[.034,.64,.087],[.059,.32,.045],[.083,-.37,.029]]) {
    const tap=c.createDelay(.1),volume=c.createGain();
    tap.delayTime.value=seconds;volume.gain.value=level;
    damp.connect(tap);tap.connect(volume);
    if(c.createStereoPanner){
      const side=c.createStereoPanner();side.pan.value=pan;
      volume.connect(side);side.connect(snd.bus);
    }else volume.connect(snd.bus);
  }
  return space=send;
}
function voice(k){
  if(voices[k])return voices[k];
  const audio=new Audio();audio.loop=true;audio.preload='auto';
  audio.onerror=()=>failed.add(k);
  audio.src=tracks[k];
  const gain=snd.ctx.createGain();gain.gain.value=0;
  snd.ctx.createMediaElementSource(audio).connect(gain);const body=snd.ctx.createBiquadFilter();
  body.type='lowshelf';body.frequency.value=165;body.gain.value=1.15;
  gain.connect(body);body.connect(snd.bus);gain.connect(musicSpace(snd.ctx));
  return voices[k]={audio,gain,stop:0,beat:-1,verse:0};
}
function ramp(v,to){const t=snd.ctx.currentTime;v.gain.gain.cancelScheduledValues(t);v.gain.gain.setValueAtTime(v.gain.gain.value,t);v.gain.gain.linearRampToValueAtTime(to,t+FADE);}
const musicBeforeCrossfade=snd.music.bind(snd);
snd.music=function(name){
  // The final turn intensifies through the combat layer without restarting the score.
  if((name==='jormadhra'||name==='jormadhra_final')&&!failed.has('boss_iomadh'))name='boss_iomadh';
  if(!this.ctx||!tracks[name]||failed.has(name))return musicBeforeCrossfade(name);
  if(this.want===name)return;
  clearTimeout(this.swap);this.want=name;this.song=name;this.step=0;this.next=0;
  const t=this.ctx.currentTime;this.bus.gain.cancelScheduledValues(t);this.bus.gain.setValueAtTime(this.bus.gain.value,t);this.bus.gain.linearRampToValueAtTime(1,t+.2);
};
const harmony187={"title": [[50, 62], [57, 69], [53, 62], [53, 69], [55, 67], [55, 62], [58, 67], [57, 69], [58, 62], [53, 70], [58, 62], [57, 69], [57, 65], [50, 69], [50, 69], [57, 64]], "myriadd_palace": [[51, 63], [51, 67], [55, 63], [51, 70], [53, 62], [53, 65], [53, 70], [48, 65], [48, 65], [48, 67], [48, 65], [58, 67], [58, 65], [51, 70], [58, 63], [50, 70]], "myriadd_out": [[51, 63], [55, 63], [55, 63], [51, 70], [53, 61], [53, 65], [53, 70], [48, 65], [53, 60], [48, 67], [53, 60], [58, 67], [58, 63], [58, 63], [58, 70], [58, 70]], "iomadh": [[55, 67], [55, 67], [53, 65], [53, 65], [48, 64], [48, 60], [55, 67], [55, 67], [55, 67], [55, 67], [53, 65], [53, 65], [48, 64], [48, 64], [55, 67], [55, 67]], "iomadh_wild": [[55, 67], [55, 62], [53, 65], [53, 65], [55, 60], [48, 67], [55, 67], [55, 67], [55, 62], [55, 62], [53, 65], [53, 65], [48, 65], [48, 67], [55, 67], [55, 67]], "iomadh_shrine": [[55, 67], [55, 62], [53, 60], [53, 62], [48, 67], [48, 65], [55, 67], [55, 67], [55, 60], [55, 62], [53, 69], [53, 60], [48, 65], [48, 67], [55, 67], [55, 67]], "gilead": [[57, 60], [57, 64], [57, 69], [57, 64], [48, 64], [55, 60], [55, 64], [50, 67], [50, 62], [50, 62], [50, 67], [57, 62], [57, 60], [57, 69], [57, 69], [57, 64]], "ehrein": [[52, 64], [52, 67], [52, 67], [52, 64], [54, 66], [54, 69], [50, 66], [50, 62], [48, 64], [48, 64], [48, 64], [48, 64], [52, 67], [52, 67], [52, 64], [52, 67]], "boss_iomadh": [[55, 62], [55, 62], [54, 70], [54, 62], [48, 63], [48, 67], [55, 62], [55, 62], [55, 62], [55, 62], [54, 69], [54, 66], [48, 63], [48, 67], [55, 67], [55, 62]], "boss_ehrein": [[52, 67], [52, 71], [52, 67], [52, 67], [54, 66], [54, 66], [54, 63], [51, 66], [48, 64], [48, 67], [48, 64], [48, 67], [52, 67], [52, 67], [52, 67], [52, 67]], "boss_gilead": [[55, 70], [55, 60], [55, 62], [58, 67], [54, 70], [54, 66], [54, 69], [48, 67], [48, 67], [51, 60], [48, 67], [55, 70], [55, 62], [55, 67], [50, 67], [50, 67]]};
function accompany(v,k){
  const score=harmony187[k],a=v.audio;
  if(!score||a.paused||!Number.isFinite(a.duration)||!a.duration)return;
  const step=Math.min(63,Math.max(0,Math.floor(a.currentTime*64/a.duration)));
  if(step===v.beat)return;
  if(step<v.beat)v.verse=(v.verse+1)%4;
  v.beat=step;
  const bar=step>>2, beat=step%4, [low,high]=score[bar], T=snd.ctx.currentTime+.02;
  const span=a.duration/16, battle=k.startsWith('boss_');
  if(!beat && (bar%4===0||v.verse===1||v.verse===3))
    snd.inst('strings',T,low-(battle?12:0),span*.84,battle?.54:.42);
  if(v.verse===2&&bar%4===2&&beat===1)snd.inst('flute',T,high,span*.42,.27);
  if((bar+v.verse)%4===3&&(beat===0||beat===2||beat===3&&v.verse===3))
    snd.inst(battle?'piano':'harp',T+.012,beat===2?high:low+12,.14,beat?.29:.38);
}
snd.tickMusic=function(){
  if(!this.ctx)return;
  if(key!==this.song){
    if(cur){const old=cur;ramp(old,0);clearTimeout(old.stop);old.stop=setTimeout(()=>{if(cur!==old)old.audio.pause();},FADE*1000+80);}
    key=this.song;cur=null;
    if(tracks[key]&&!failed.has(key)){cur=voice(key);clearTimeout(cur.stop);ramp(cur,.89);}
  }
  // A transition can have several active voices, including when the destination is synthesized.
  if(!game.opts.sound||game.state==='paused'){
    for(const v of Object.values(voices))if(!v.audio.paused)v.audio.pause();
    return;
  }
  if(!cur||failed.has(key))return original();
  if(!cur.audio.paused)accompany(cur,key);
  else if(cur.audio.paused&&this.ctx.state==='running')cur.audio.play().catch(()=>{});
};
})();
