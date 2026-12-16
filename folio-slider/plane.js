import{create,make,controls,offset,mod,tiles,gestures,viewer}from './core.js';
export function plane(host,items,spec) {
 const css=`
 .shell{background:${spec.paper};color:${spec.ink};padding:14px}
 .stage{height:clamp(250px,47vw,480px);perspective:950px;overflow:hidden;isolation:isolate}
 .tile{position:absolute;background:#c5c6b7;left:50%;top:50%;width:${spec.width};height:${spec.height};border:0;padding:0;overflow:hidden;border-radius:${spec.radius};box-shadow:0 10px 28px #0002;transition:transform .47s cubic-bezier(.2,.65,.19,1),opacity .47s,filter .48s}
 .stage.dragging .tile{transition:none}
 `+(spec.css||'');
 const {shell,destroy}=create(host,spec.name,css);
 const stage=make('div','stage');shell.append(stage);if(!items.length)return destroy;
 let cur=0,pos=0,travel=0;const count=items.length;
 const update=(n,temporary=false)=>{if(!temporary){cur=mod(n,count);pos=cur;title.textContent=`${String(cur+1).padStart(2,'0')} / ${count}  ·  ${items[cur].title||''}`}
  return cards.forEach((b,i)=>{const d=offset(i,n,count),state=spec.pose(d,stage.clientWidth,spec);
    b.style.transform=`translate(-50%,-50%) ${state.transform}`;
    b.style.opacity=String(state.opacity);b.style.filter=state.filter||'';b.style.zIndex=String(state.z??100-Math.floor(Math.abs(d)*12));b.style.pointerEvents=state.opacity<.12?'none':'auto';b.tabIndex=i===cur?0:-1;b.setAttribute('aria-current',String(i===cur));
  });
 };
 let timer;
 const drag=gestures(stage,n=>update(cur+n),{move:d=>{stage.classList.add('dragging');travel=d;update(pos-d/Math.min(270,Math.max(80,stage.clientWidth*.24)),true)},done:()=>{stage.classList.remove('dragging');if(Math.abs(travel)<26)update(cur);travel=0}});
 const cards=tiles(items,stage,(i,b,e)=>{if(drag(e))return;if(i===cur)viewer(shell,items,i);else update(i)});
 if(spec.decorate)cards.forEach((b,i)=>spec.decorate(b,items[i]));
 const title=controls(shell,n=>update(cur+n));const play=make('button');play.type='button';play.textContent='Play';play.setAttribute('aria-label','Auto advance');
 if(spec.autoplay){let on=false;shell.querySelector('.nav').prepend(play);play.addEventListener('click',()=>{on=!on;play.textContent=on?'Stop':'Play';clearInterval(timer);if(on)timer=setInterval(()=>{if(!stage.matches(':hover,:focus-within')&&!shell.querySelector('dialog'))update(cur+1)},2800)})}
 const ro=new ResizeObserver(()=>update(cur));ro.observe(stage);update(0);
 return()=>{ro.disconnect();clearInterval(timer);destroy()};
}
