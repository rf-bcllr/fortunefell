const workshopGroups159={
  weapons:{keys:['draw','gchain','tchain','pchain'],label:['Armas e flechas','Weapons & arrows']},
  moves:{keys:['ironGrip','dash','stomp'],label:['Habilidades','Abilities']},
  upgrades:{keys:['life','rec'],label:['Melhorias','Upgrades']},
};
const workshopPages159=new Set(['abilities','quarters','ability','commission']);
function menuButtons159(){
  return Array.from($('menu').querySelectorAll('[data-menu-index]'))
    .sort((a,b)=>Number(a.dataset.menuIndex)-Number(b.dataset.menuIndex));
}
function layoutWorkshop159(show,title,items,opt={}){
  const menu=$('menu'), list=$('menuItems'), page=opt.palacePage;
  menu.querySelector('.workshop-tabs-159')?.remove();
  menu.querySelector('.workshop-footer-159')?.remove();
  const workshop=workshopPages159.has(page);
  menu.classList.toggle('workshop-159',workshop);
  if(workshop&&(page==='ability'||page==='commission'))items=[...items,workshopExit159()];
  const result=show.call(this,title,items,opt);
  if(!workshop)return result;
  const itemsNodes=[...list.children];
  if(page==='abilities'||page==='quarters'){
    const tabs=document.createElement('div');
    tabs.className='workshop-tabs-159';
    list.before(tabs);
    tabs.append(...itemsNodes.slice(0,2));
  }
  if(page==='abilities'){
    for(const [group,info] of Object.entries(workshopGroups159)){
      const first=itemsNodes.find((node,i)=>info.keys.includes(items[i]?.card));
      if(!first)continue;
      const label=document.createElement('h3');
      label.className='workshop-category-159';
      label.textContent=TR(...info.label);
      label.dataset.group=group;
      first.before(label);
    }
  }
  list.scrollTop=0;
  const footer=document.createElement('div');
  footer.className='workshop-footer-159';
  const key=document.createElement('kbd');
  key.textContent='Esc';
  footer.append(key,itemsNodes.at(-1));
  list.after(footer);
  return result;
}
const installInterfaceBefore159=installFinalArt;
installFinalArt=function(...args){
  const result=installInterfaceBefore159.apply(this,args);
  const show=Menu.show;
  Menu.show=function(...menuArgs){return layoutWorkshop159.call(this,show,...menuArgs);};
  return result;
};
function workshopExit159(){
  return {label:TR('Sair da oficina','Leave the workshop'),icon:'m_exit',act:()=>Menu.close()};
}
