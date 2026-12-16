import {plane} from '../folio-slider/plane.js';
export function mount(host,items){return plane(host,items,{
 name:'Motion Carousel',paper:'#181a21',ink:'#ffeedb',width:'min(30%,265px)',height:'76%',radius:'4px',autoplay:true,
 pose(d,w){const a=Math.abs(d);return {transform:`translate3d(${d*w*.218}px,${Math.sin(d*.92)*14+Math.max(0,a-.6)**1.5*12}px,${-a*a*44}px) rotateY(${Math.sin(d*.65)*34}deg) rotateZ(${d*3}deg) skewY(${d*-5}deg)`,opacity:a>3?0:Math.max(.1,1-a*.16),filter:`saturate(${1-a*.09})`}},
 decorate(b){b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.setProperty('--glint',String(Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)))+'%')})},
 css:'.shell::after{content:"";position:absolute;inset:67% 0 15%;z-index:0;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0 38px,#a19c8933 39px 40px);transform:perspective(300px) rotateX(58deg);opacity:.32}.tile::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at var(--glint,50%) 50%,#ffda8c45,transparent 65%);opacity:0;pointer-events:none;transition:opacity .25s}.tile:hover::after{opacity:1}'
});}
