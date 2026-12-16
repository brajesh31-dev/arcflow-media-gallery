import{create,make,controls,mod,tiles,gestures,viewer,demoMotion}from '../folio-slider/core.js';
export function mount(host,items=[]){
 const {shell,destroy}=create(host,'Orbit Gallery',`
 .shell{background:#e8e9e2;padding:12px;--tile:clamp(72px,18%,185px)}
 .top{display:flex;gap:6px;justify-content:center}.top button{padding:7px 14px;min-height:44px;border:1px solid #272e24;background:transparent}.top button[aria-pressed=true]{background:#272e24;color:#fefdf6}
 .stage{height:clamp(265px,48vw,460px);overflow:hidden;perspective:900px}
 .tile{position:absolute;width:var(--tile);height:44%;top:50%;left:50%;padding:0;border:0;background:#bdc1b7;box-shadow:0 9px 20px #161c182d;transition:transform .48s ease,opacity .35s}
 .stage.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(27%,130px),1fr));align-content:center;gap:7px;padding:5px;height:auto;min-height:220px}.stage.grid .tile{position:relative;width:100%;height:clamp(90px,16vw,160px);top:auto;left:auto;box-shadow:none}.stage.grid .tile.picked{outline:2px solid #a73926;outline-offset:2px}
 .tile img:not([src]){visibility:hidden}
 `);
 if(!items.length)return destroy;
 const top=make('div','top'),stage=make('div','stage');shell.append(top,stage);let current=0,grid=false,moving=null,pointerOrigin=null,reordered=false,angle=0;
 const order=items.map((_,i)=>i);
 const drag=gestures(stage,n=>{if(!grid){current=mod(current+n,items.length);position()}},{enabled:()=>!grid,move:d=>{if(!grid){angle=-d/210;position()}},done:()=>{angle=0;position()}});
 const cards=tiles(items,stage,(i,b,e)=>{if(drag(e)||reordered)return;if(grid||i===current)viewer(shell,items,i);else{current=i;position()}});
 cards.forEach((b,i)=>{
  b.addEventListener('pointerdown',e=>{if(grid&&e.isPrimary){pointerOrigin={x:e.clientX,y:e.clientY};moving=i;reordered=false}});
  stage.addEventListener('pointerup',e=>{if(!grid||moving!==i||!pointerOrigin)return;const distance=Math.hypot(e.clientX-pointerOrigin.x,e.clientY-pointerOrigin.y);const t=b.getRootNode().elementFromPoint(e.clientX,e.clientY)?.closest('.tile');const dest=cards.indexOf(t);if(distance>10&&dest>=0&&dest!==moving){reordered=true;const from=order.indexOf(moving),to=order.indexOf(dest);order.splice(from,1);order.splice(to,0,moving);position();queueMicrotask(()=>setTimeout(()=>reordered=false,0))}moving=null;pointerOrigin=null});
  b.addEventListener('keydown',e=>{if(!grid||!e.shiftKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();e.stopPropagation();const n=order.indexOf(i),j=mod(n+(e.key==='ArrowLeft'?-1:1),order.length);order.splice(n,1);order.splice(j,0,i);position();b.focus()});
 });
 const title=controls(shell,n=>{current=mod(current+n,items.length);position()});
 for(const [value,name] of [[false,'Orbit'],[true,'Grid']]){const b=make('button','',name);b.type='button';b.addEventListener('click',()=>{grid=value;stage.classList.toggle('grid',grid);[...top.children].forEach((k,i)=>k.setAttribute('aria-pressed',String(i===Number(grid))));position()});b.setAttribute('aria-pressed',String(!value));top.append(b)}
 function position(){const w=stage.clientWidth,h=stage.clientHeight;title.textContent=grid?'Drag cards to rearrange · Shift + arrow on a card':items[current]?.title||'';cards.forEach((b,i)=>{b.setAttribute('aria-current',String(i===current));if(grid){b.style.order=order.indexOf(i);b.style.transform='';b.style.opacity=1;b.style.zIndex='';b.style.pointerEvents='';b.tabIndex=0;return}
 const a=(i-current)*Math.PI*2/cards.length+angle,c=Math.cos(a);b.style.transform=`translate(-50%,-50%) translate3d(${Math.sin(a)*w*.33}px,${-c*h*.11}px,${(c-1)*195}px) scale(${.78+c*.22}) rotateY(${Math.sin(a)*-22}deg)`;b.style.opacity=.57+c*.43;b.style.zIndex=Math.round(60+c*45);b.style.pointerEvents='auto';b.tabIndex=i===current?0:-1;})}
 const pause=make('button');pause.type='button';shell.querySelector('.nav').prepend(pause);const stop=demoMotion(stage,()=>{current=mod(current+1,items.length);position()},{button:pause,allowed:()=>!grid&&items.length>1&&!shell.querySelector('dialog')});
 const watch=new ResizeObserver(position);watch.observe(stage);position();return()=>{watch.disconnect();stop();destroy()};
}
