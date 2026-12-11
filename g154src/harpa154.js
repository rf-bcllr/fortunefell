  let harpBuffer, activeHarp, harpRequest=0;
  const harpFade=.14;
  function rampHarpGain(param,volume,time) {
    const level=param.value;
    param.cancelScheduledValues(time);
    param.setValueAtTime(level,time);
    param.linearRampToValueAtTime(volume,time+harpFade);
  }
  function fadeMapMusic(volume) {
    rampHarpGain(Snd.musicOutput.gain,volume,Snd.ctx.currentTime);
  }
  async function playHarp() {
    const ctx=Snd.ctx, map=G.map;
    if(!G.opts.sound||!ctx) return;
    const request=++harpRequest;
    let voice;
    try {
      harpBuffer ||= fetch('ff150/harpa.mp3').then(response=>{
        if(!response.ok) throw Error(`Harpa: ${response.status}`);
        return response.arrayBuffer();
      }).then(bytes=>ctx.decodeAudioData(bytes));
      const buffer=await harpBuffer;
      if(request!==harpRequest||ctx!==Snd.ctx||G.map!==map||!G.opts.sound||G.state!=='play') return;

      voice=ctx.createBufferSource();
      const gain=ctx.createGain();
      voice.buffer=buffer;
      gain.gain.value=.58;
      voice.connect(gain);
      gain.connect(Snd.gain);
      stopHarp(false);
      activeHarp={voice,gain};
      voice.onended=()=>{
        voice.disconnect();
        gain.disconnect();
        if(activeHarp?.voice!==voice) return;
        activeHarp=null;
        fadeMapMusic(1);
      };
      voice.start(ctx.currentTime+harpFade);
      fadeMapMusic(0);
    } catch(error) {
      harpBuffer=null;
      if(voice&&activeHarp?.voice===voice){
        voice.disconnect();
        activeHarp.gain.disconnect();
        activeHarp=null;
        fadeMapMusic(1);
      }
      console.warn('Falha ao tocar a harpa',error);
    }
  }
  function stopHarp(restore=true) {
    if(restore) harpRequest++;
    if(!activeHarp) return;
    const {voice,gain}=activeHarp, time=Snd.ctx.currentTime;
    activeHarp=null;
    rampHarpGain(gain.gain,0,time);
    voice.stop(time+harpFade);
    if(restore) fadeMapMusic(1);
  }
