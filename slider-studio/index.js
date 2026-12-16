import {rail} from './rail.js';
const modes=['Slide','Fade','Parallax','Zoom','Stack','Cards','Flip'];
export const mount=(host,items)=>rail(host,items,{name:'Slider Studio',video:true,modes,css:':host{background:#eeebe2;color:#2e302a}.stage{--w:69%;--h:86%;background:linear-gradient(125deg,#d0d5c9,#eee9db)}.card{--r:4px;border:1px solid #777e72}',layout(d,{w,mode}){const a=Math.abs(d),o=Math.max(0,1-a);const effects={
 Slide:['translateX('+d*w*.715+'px)',a<1.65?1:0],
 Fade:['translateZ('+(-a*2)+'px)',o],
 Parallax:['translateX('+d*w*.715+'px)',a<1.65?1:0,'translateX('+(-d*6)+'%) scale(1.2)'],
 Zoom:['scale('+(1+a*.48)+')',o,'translateX('+(-d*4)+'%) scale(1.15)'],
 Stack:['translateX('+d*w*.14+'px) translateY('+d*10+'px) rotate('+d*4+'deg) scale('+Math.max(.6,1-a*.14)+')',Math.max(0,1-a*.28)],
 Cards:['translateX('+d*w*.25+'px) translateY('+a*19+'px) rotate('+d*11+'deg) scale('+Math.max(.55,1-a*.14)+')',Math.max(0,1-a*.25)],
 Flip:['translateX('+d*w*.25+'px) rotateY('+d*75+'deg)',a<1?o:0]
 };const [transform,opacity,inner]=effects[mode]||effects.Slide;return {transform,opacity,inner}}});
