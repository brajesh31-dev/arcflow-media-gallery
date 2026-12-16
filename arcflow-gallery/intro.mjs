const clamp=(v)=>Math.min(1,Math.max(0,v));
const ease=(v)=>{const x=clamp(v);return x*x*(3-2*x)};
export const INTRO_MS=4550;
export function introPose(elapsed,index,count){
  const t=clamp(elapsed/INTRO_MS), delay=index/Math.max(1,count-1)*.13;
  const fan=ease((t-delay)/.22),fold=ease((t-.52-delay*.31)/.135);
  const radius=fan*(1-fold),angle=-Math.PI/2+Math.PI*2*(index/count)+t*2.72;
  const opacity=ease((t-delay)/.08)*(1-ease((t-.776)/.099));
  const spread=ease((t-.76)/.24);
  return {radius,angle,opacity,spread,spreadY:ease((t-.81)/.19),mediaOpacity:ease((t-.785)/.095)};
}
