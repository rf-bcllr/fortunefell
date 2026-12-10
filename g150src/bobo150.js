// Bobo da corte de Éhrein, com a folha completa e o busto do mesmo personagem.
{
  const id='bobo_corte';
  ART_PNG.bobo150_idle='ff150/bobo_2x.png';
  ART_PNG.bobo150_portrait='ff150/bobo-retrato.png';
  ASSET_SPEC.bobo150_idle={width:208,height:78,alpha:true,category:'sprite',required:true};
  ASSET_SPEC.bobo150_portrait={width:128,height:128,alpha:true,category:'portrait',required:true};

  NAMES[id]=['Bobo da corte','Court fool'];
  ent(LEVELS.ec,'npc',(145-8)/TS,12,{id,look:id,face:1});
  Talk[id]=function*(){
    yield* sayAt148(0,id,'Pódhraic? Ora, foi bobo do rei Midhra. Fizeram-se amigos, e el-rei fê-lo chanceler. Hoje é chanceler de Myriadd.',
      'Pódhraic? Why, he was King Midhra’s fool. They became friends, and the king made him chancellor. Today he is Chancellor of Myriadd.');
    yield* sayAt148(1,id,'Quanto ao meu ofício… só em Éhrein ainda se guardam os bobos da corte.',
      'As for my trade… only Éhrein still keeps court fools.');
  };

  const original=ENT.npc;
  ENT.npc=function(e){
    const npc=original(e);
    if(npc.id!==id) return npc;
    const fallback=npc.draw;
    npc.draw=function(ctx){
      const art=Art.get('bobo150_idle');
      if(!art) return fallback.call(this,ctx);
      const time=G.tick%240;
      const frame=time<110?0:time<145?1:time<194?2:3;
      ctx.save();
      ctx.imageSmoothingEnabled=false;
      ctx.translate(Math.round(this.x-G.cam.x),Math.round(this.y-G.cam.y));
      if(this.dirFace<0)ctx.scale(-1,1);
      ctx.drawImage(art,frame*52,0,52,78,-13,-39,26,39);
      ctx.restore();
    };
    return npc;
  };
  const installBefore=installFinalArt;
  installFinalArt=function(){
    installBefore();
    const previousNpc=npcSprite;
    const frames=[];
    npcSprite=function(look,frame,...rest){
      if(look!==id) return previousNpc(look,frame,...rest);
      const index=(frame||0)%4;
      if(!frames[index]){
        const detail=Art.cell('bobo150_idle',index,52,78,4);
        const logical=mkc(26,39);
        if(detail){
          const ctx=logical.getContext('2d');
          ctx.imageSmoothingEnabled=false;
          ctx.drawImage(detail,0,0,26,39);
        }
        const pair=FA_pair(logical);
        if(detail){attachSpriteDetail(pair,detail);frames[index]=pair;}
        return pair;
      }
      return frames[index];
    };
    const previous=portrait;
    portrait=function(who,...rest){
      return (who===id&&Art.get('bobo150_portrait'))||previous(who,...rest);
    };
    if(window.__ff)Object.assign(window.__ff,{portrait,npcSprite});
  };
}
