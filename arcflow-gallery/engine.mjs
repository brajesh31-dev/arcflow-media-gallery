export const mod=(value,length)=>length>0?((value%length)+length)%length:0;
export function arcOffset(index,position,length){
  return length>0?mod(index-position+length/2,length)-length/2:0;
}
export function frameAt(offset){
  const a=Math.abs(offset);
  return {x:offset,y:Math.min(3,a)**1.6,rotate:Math.max(-3,Math.min(3,offset))*8,scale:Math.max(.76,1-a*.073),depth:100-Math.round(a*14)};
}
export function snap(position,velocity,length,reduced=false){
  if(length<2)return 0;
  return Math.round(position+(reduced?0:Math.max(-1.75,Math.min(1.75,velocity*165))));
}
export function safeMediaUrl(value,base,allowBlob=false){
  if(typeof value!=='string'||!value.trim())return '';
  try{const u=new URL(value,base);return (['http:','https:','file:'].includes(u.protocol)||(allowBlob&&u.protocol==='blob:'))?u.href:''}catch{return ''}
}
