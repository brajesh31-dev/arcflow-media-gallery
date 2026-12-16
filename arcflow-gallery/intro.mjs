const clamp=(v)=>Math.min(1,Math.max(0,v));
const ease=(v)=>{const x=clamp(v);return x*x*(3-2*x)};
export const INTRO_MS=3820;
export function introPose(elapsed,index,count){
  const t=clamp(elapsed/INTRO_MS), delay=index/Math.max(1,count-1)*.13;
  const fan=ease((t-delay)/.235),fold=ease((t-.59-delay*.44)/.155);
  const radius=fan*(1-fold),angle=-Math.PI/2+Math.PI*2*(index/count)+t*2.72;
  const opacity=ease((t-delay)/.08)*(1-ease((t-.776)/.099));
  const spread=ease((t-.76)/.24);
  return {radius,angle,opacity,spread,mediaOpacity:ease((t-.785)/.095)};
}
