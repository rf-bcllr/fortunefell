import lightning from './lightning.mjs';
import rain from './rain.mjs';

// Sprite Fusion outputs packed RGBA color and additive light in separate buffers.
export function composite(frame, output) {
  const {color,light}=frame;
  for(let i=0;i<color.length;i++){
    const c=color[i], l=light[i], j=i*4;
    const red=l&255,green=(l>>>8)&255,blue=(l>>>16)&255;
    output[j]=(c&255)+red;
    output[j+1]=((c>>>8)&255)+green;
    output[j+2]=((c>>>16)&255)+blue;
    output[j+3]=Math.max(c>>>24,Math.round(Math.max(red,green,blue)*.76));
  }
  return output;
}

const surfaces=new Map();
function paint(ctx, effect, ox, oy, width, height, x, y, layer){
  const key=width+'x'+height;
  let surface=surfaces.get(key);
  if(!surface){
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const pen=canvas.getContext('2d');
    surface={canvas,pen,pixels:pen.createImageData(width,height),
      frame:{w:width,h:height,ox:0,oy:0,color:new Uint32Array(width*height),light:new Uint32Array(width*height)}};
    surfaces.set(key,surface);
    // Actor and storm canvases are shared across the whole map.
    if(surfaces.size>14)surfaces.delete(surfaces.keys().next().value);
  }
  const {frame,pixels,pen,canvas}=surface;
  frame.ox=Math.round(ox);frame.oy=Math.round(oy);
  frame.color.fill(0);frame.light.fill(0);
  effect.draw(frame,layer);
  composite(frame,pixels.data);
  pen.putImageData(pixels,0,0);
  ctx.drawImage(canvas,Math.round(x),Math.round(y));
}

const spriteMasks=new WeakMap();
function silhouette(image,width,height){
  let mask=spriteMasks.get(image);
  if(!mask){
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(image,0,0,width,height);
    mask={w:width,h:height,data:new Uint32Array(ctx.getImageData(0,0,width,height).data.buffer)};
    spriteMasks.set(image,mask);
  }
  return mask;
}

const animatedActors=new WeakMap();
function actorGlow(ctx, actor, image, x, y, width, height, age, tick, strength){
  if(strength<=0)return;
  let state=animatedActors.get(actor);
  if(!state||tick<state.tick||tick-state.tick>18){
    const sample={x:0,y:0};
    state={sample,tick:tick-1,effect:lightning({
      kind:'crackle',duration:600,radius:30, seed:((actor.x||actor.baseX||1)*19)|0,
      actor:{silhouette:()=>sample},ground:()=>state.ground*2
    })};
    animatedActors.set(actor,state);
  }
  const left=Math.round(x),top=Math.round(y);
  // Run the crackle in actor-local space so its sparks move with the sprite.
  Object.assign(state.sample,silhouette(image,width,height),{x:0,y:0});
  state.ground=height;
  for(let i=state.tick;i<tick;i++)state.effect.update(1/60);
  state.tick=tick;
  const pad=18;
  ctx.save();
  ctx.globalAlpha*=strength;
  paint(ctx,state.effect,-pad,-pad,80,80,left-pad,top-pad);
  ctx.restore();
}

window.FFSpriteFusion={lightning,rain,paint,actorGlow};
