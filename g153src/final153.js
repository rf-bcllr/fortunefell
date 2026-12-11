function ending151(end,leave) {
  const choices=[...end.children];
  const stats=document.createElement('section');
  stats.className='end-stats-151';
  stats.id='end-stats-151';
  stats.hidden=true;
  stats.innerHTML='<header><h2>'+TR('Estatísticas da partida','Run statistics')+'</h2></header>'+
    '<dl>'+endingStats151().map(([icon,label,value])=>
      '<div>'+arcanaEmblem(icon)+'<dt>'+arcanaEsc(label)+'</dt><dd>'+arcanaEsc(value)+'</dd></div>').join('')+'</dl>';
  end.append(stats);
  Menu.close();
  const active=()=>end.isConnected&&G.state==='end';
  waitEnding153(9200,active,()=>{
    for(const item of choices) item.hidden=true;
    stats.hidden=false;
    end.classList.add('stats-open-151');
    waitEnding153(10500,active,()=>vaultEpilogue153(end,leave));
  });
}

function waitEnding153(duration,active,advance){
  let previous=performance.now();
  function tick(now){
    if(!active()) return;
    if(!document.hidden) duration-=Math.min(50,Math.max(0,now-previous));
    previous=now;
    if(duration<=0) advance();else requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
