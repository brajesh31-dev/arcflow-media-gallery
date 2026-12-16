import {plane} from '../folio-slider/plane.js';
export function mount(host,items){return plane(host,items,{
 name:'3D Scale Carousel',paper:'#eef0e9',ink:'#272d26',width:'min(45%,400px)',height:'70%',radius:'13px',autoplay:true,
 pose(d,w){const a=Math.abs(d), falloff=Math.exp(-a*.47);return {transform:`translate3d(${Math.sign(d)*(1-falloff)*w*.75}px,0,${-a*50}px) scale(${.51+falloff*.49})`,opacity:a>3?0:Math.max(.08,falloff**1.25),filter:`blur(${Math.min(4,a**1.3*1.2)}px)`}},
 css:'.tile[aria-current=true]{outline:1px solid #33382b;outline-offset:6px}'
});}
