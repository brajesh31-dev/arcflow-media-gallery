import{make,create,controls,mod,gestures,tiles,viewer}from './core.js';
export function mount(host,items=[]){
 const {shell,destroy}=create(host,'Folio Slider',`
 .shell{background:#191f1e;color:#f3efe5;padding:clamp(10px,3vw,25px)}
 .stage{height:clamp(220px,48vw,540px);display:flex;gap:6px;overflow:hidden}
 .tile{padding:0;border:0;background:#334139;position:relative;flex:1 1 0;min-width:0;overflow:hidden;transition:flex .54s cubic-bezier(.22,.68,.19,1)}
 .tile.current{flex-grow:6}.tile img{opacity:.72;transition:opacity .35s}.tile.current img{opacity:1}
 .tile span{position:absolute;bottom:0;left:0;padding:14px 10px;background:#111a;color:white;font:600 .85rem monospace;white-space:nowrap}.tile:not(.current) span{font-size:.68rem}
 `);
 const stage=make('div','stage');shell.append(stage);if(!items.length)return destroy;
 const list=items.slice(0,12);let cur=0,auto=false,timer;
 const mark=i=>{cur=mod(i,list.length);cards.forEach((b,j)=>{b.classList.toggle('current',j===cur);b.setAttribute('aria-current',String(j===cur))});label.textContent=`${String(cur+1).padStart(2,'0')} / ${list[cur].title||''}`};
 const drag=gestures(stage,n=>mark(cur+n));
 const cards=tiles(list,stage,(i,b,e)=>{if(drag(e))return;if(i===cur)viewer(shell,list,i);else mark(i)});
 cards.forEach((b,i)=>{b.append(make('span','',String(i+1).padStart(2,'0')));b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!e.buttons)mark(i)});b.addEventListener('focus',()=>mark(i))});
 const label=controls(shell,n=>mark(cur+n));const toggle=make('button','','Play');toggle.type='button';toggle.style.cssText='min-width:48px;border-radius:0;padding-inline:6px';shell.querySelector('.nav').prepend(toggle);
 toggle.addEventListener('click',()=>{auto=!auto;toggle.textContent=auto?'Pause':'Play';clearInterval(timer);if(auto)timer=setInterval(()=>{if(!stage.matches(':hover,:focus-within')&&!shell.querySelector('dialog'))mark(cur+1)},2800)});
 mark(0);return()=>{clearInterval(timer);destroy()};
}
