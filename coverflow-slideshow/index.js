import {plane} from '../folio-slider/plane.js';
export function mount(host,items){return plane(host,items,{
 name:'Coverflow Slideshow',paper:'#151818',ink:'#f8f6ef',width:'min(46%,420px)',height:'74%',radius:'7px',autoplay:true,
 pose(d,w){const a=Math.abs(d), sign=Math.sign(d);return {transform:`translate3d(${sign*Math.min(3,a)*w*.215}px,0,${-Math.min(3,a)*136}px) rotateY(${sign*-Math.min(1,a)*53}deg) scale(${1-.06*Math.min(a,3)})`,opacity:a>2.7?0:1-a*.21,filter:`brightness(${Math.max(.49,1-a*.18)})`}},
 css:'.stage{background:radial-gradient(ellipse,#383e3b,transparent 65%)}.tile[aria-current=true]{box-shadow:0 20px 50px #0008}'
});}
