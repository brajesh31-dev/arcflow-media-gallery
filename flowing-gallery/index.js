import{make,create,mod,gestures,tiles,viewer}from '../folio-slider/core.js';
export function mount(host,items=[]){
 const {shell,destroy}=create(host,'Flowing Gallery',`
 .shell{background:#edede6;padding:9px 0}.stage{overflow:hidden}.row{display:flex;width:max-content;gap:8px;margin:8px 0;animation:drift 27s linear infinite}.row:nth-child(2){animation-direction:reverse;animation-duration:32s}
 .row:hover,.row:focus-within,.shell:not(.onscreen) .row,.shell.paused .row,.shell:has(dialog) .row{animation-play-state:paused}
 @keyframes drift{from{margin-left:-210px}to{margin-left:-650px}}
 .tile{border:0;padding:0;flex:0 0 clamp(102px,22vw,230px);height:clamp(115px,19vw,220px);overflow:hidden;background:#d4d5c9;transition:flex-basis .4s ease}.tile:nth-child(3n){flex-basis:clamp(135px,29vw,290px)}.tile.hot,.tile:hover,.tile:focus-visible{flex-basis:clamp(160px,35vw,355px)}
 .pause{display:block;margin:6px auto 2px;padding:6px 12px;min-height:40px;border:1px solid #4d5143;background:#f7f7f0}
 `);
 if(!items.length)return destroy;
 const stage=make('div','stage');shell.append(stage);let current=0,touch=-1,phase=0;
 const drag=gestures(stage,n=>{phase+=n;stage.querySelectorAll('.row').forEach((r,i)=>r.style.transform=`translateX(${(i%2===0?-1:1)*Math.max(-5,Math.min(5,phase))*45}px)`)});
 for(let r=0;r<3;r++){const row=make('div','row');stage.append(row);const data=Array.from({length:Math.max(12,items.length)},(_,i)=>items[mod(i+r*2,items.length)]);tiles(data,row,(i,b,e)=>{if(drag(e))return;current=mod(i+r*2,items.length);if(matchMedia('(pointer:coarse)').matches&&touch!==current){shell.querySelectorAll('.hot').forEach(a=>a.classList.remove('hot'));b.classList.add('hot');touch=current;return}viewer(shell,items,current)})}
 const pause=make('button','pause','Pause drift');pause.type='button';shell.append(pause);pause.addEventListener('click',()=>{const v=shell.classList.toggle('paused');pause.textContent=v?'Resume drift':'Pause drift'});const io=new IntersectionObserver(([e])=>shell.classList.toggle('onscreen',e.isIntersecting));io.observe(stage);
 const sync=()=>{shell.classList.toggle('onscreen',!document.hidden&&stage.getBoundingClientRect().bottom>0&&stage.getBoundingClientRect().top<innerHeight)};document.addEventListener('visibilitychange',sync);
 return()=>{io.disconnect();document.removeEventListener('visibilitychange',sync);destroy()};
}
