import './arcflow-gallery/index.js';
import { campaignItems, fieldItems } from './demo-data.js';
import {mount as folio} from './folio-slider/index.js';
import {mount as flowing} from './flowing-gallery/index.js';
import {mount as coverflow} from './coverflow-slideshow/index.js';
import {mount as motion} from './motion-carousel/index.js';
import {mount as galleryOrbit} from './orbit-gallery/index.js';
import {mount as scale} from './scale-carousel/index.js';
import {mount as glass} from './glass-carousel/index.js';
import {mount as liquid} from './liquid-carousel/index.js';
import {mount as media} from './media-carousel/index.js';
import {mount as stamp} from './stamp-scrapbook/index.js';
import {mount as arc} from './arc-flow-carousel/index.js';
import {mount as corridor} from './image-corridor/index.js';
import {mount as carouselOrbit} from './orbit-carousel/index.js';
import {mount as stack} from './stack-flow-carousel/index.js';
import {mount as studio} from './slider-studio/index.js';
import {mount as lumina} from './lumina-parallax/index.js';
import {mount as focus} from './focus-slideshow/index.js';
import {mount as wave} from './waveflow-carousel/index.js';
const main=(host,items)=>{
 const a=document.createElement('arcflow-gallery');a.setAttribute('aria-label','Arcflow Media Gallery');a.setAttribute('inline-video','');host.append(a);a.items=items;a.selectedIndex=Math.min(4,items.length-1);
 let opened=false;
 return {setActive(active){a.toggleAttribute('flow',active);a.toggleAttribute('paused',!active);if(active&&!opened){opened=true;a.playIntro()}}};
};
export const studies=[
['arcflow-gallery','Arcflow Media Gallery','flagship','An uninterrupted film ribbon clipped by a mirrored arc.',main],
['folio-slider','Folio Slider','first','An expanding editorial panel with neighboring previews.',folio],
['flowing-gallery','Flowing Gallery','first','An uninterrupted horizontal flow of media.',flowing],
['coverflow-slideshow','Coverflow Slideshow','first','A front-facing slide framed by angled neighbors.',coverflow],
['motion-carousel','Motion Carousel','first','Media navigation with a distinct animated reveal.',motion],
['orbit-gallery','Orbit Gallery','second','A spatial gallery arranged around a movable orbit.',galleryOrbit],
['scale-carousel','3D Scale Carousel','second','Image scale and depth change as the selection moves.',scale],
['glass-carousel','Glass Carousel','second','A faceted glass-like photograph orb.',glass],
['liquid-carousel','Liquid Carousel','second','An image transition guided by a moving liquid lens.',liquid],
['media-carousel','Media Carousel','second','A media viewer with image and video thumbnails.',media],
['stamp-scrapbook','Stamp Scrapbook','second','A draggable set of floating photographic postcards.',stamp],
['arc-flow-carousel','Arc Flow Carousel','second','Independent cards fan out along a curved track.',arc],
['image-corridor','Image Corridor','second','An animated corridor through layers of photographs.',corridor],
['orbit-carousel','Orbit Carousel','second','A perspective ring that brings one slide forward.',carouselOrbit],
['stack-flow-carousel','Stack Flow Carousel','second','A deck that cycles through layered depth.',stack],
['slider-studio','Slider Studio','second','One media set, seven motion treatments.',studio],
['lumina-parallax','Lumina Parallax','second','An atmospheric frame with separate inner image movement.',lumina],
['focus-slideshow','Focus Slideshow','second','One dominant image with the caption inside the frame.',focus],
['waveflow-carousel','Waveflow Carousel','second','Two photograph ribbons traveling in opposing waves.',wave]
];

const list=document.querySelector('#studies'),labels={flagship:'Flagship / Gallery',first:'Gallery & motion / Set 1',second:'Gallery & motion / Set 2'};
const rootUrl='https://brajesh31-dev.github.io/arcflow-media-gallery/';
const repo='https://github.com/brajesh31-dev/arcflow-media-gallery';
const packageVersion='1.1.0';
const cards=[],instances=new WeakMap();
const make=(tag,cl,value)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(value)e.textContent=value;return e};
const loadObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){mountStudy(e.target);loadObserver.unobserve(e.target)}},{rootMargin:'180px'});
const visibleObserver=new IntersectionObserver(entries=>{
 for(const e of entries){const visible=e.isIntersecting&&e.intersectionRatio>=.12;if(visible)mountStudy(e.target);instances.get(e.target)?.setActive?.(visible&&!document.hidden)}
},{threshold:0.12});
document.addEventListener('visibilitychange',()=>{for(const card of cards){const d=card.querySelector('.demo');const rect=d.getBoundingClientRect();instances.get(d)?.setActive?.(!document.hidden&&!card.hidden&&rect.top<innerHeight&&rect.bottom>0)}});
function mountStudy(el){
 if(el.dataset.state)return;
 const i=+el.dataset.index,[slug,,group,,mount]=studies[i];
 const set=(i%3===0&&i>0)?fieldItems:campaignItems;const n=set.length,offset=i===0?0:(i*3)%n;
 const rotated=set.slice(offset).concat(set.slice(0,offset));
 const items=(group==='flagship'?rotated:rotated.slice(0,7)).map(x=>({...x}));
 try{const instance=mount(el,items);if(instance&&typeof instance==='object')instances.set(el,instance);el.dataset.state='ready'}catch(err){el.dataset.state='error';el.append(make('p','error','This study could not load.'));console.error(slug,err)}
}
async function copy(value,line,msg,status){
 try{await navigator.clipboard.writeText(value);status.textContent=msg}
 catch{
  const temporary=document.createElement('textarea');temporary.value=value;temporary.setAttribute('readonly','');
  temporary.style.cssText='position:fixed;left:0;top:0;opacity:0';document.body.append(temporary);temporary.select();
  let ok=false;try{ok=document.execCommand('copy')}catch{}temporary.remove();
  if(ok)status.textContent=msg; else{line.value=value;line.focus();line.select();status.textContent='Selected. Press Ctrl+C or Command+C to copy.'}
 }
}
function htmlFor(slug){
 const id='sample-'+slug, media=JSON.stringify([{src:rootUrl+'assets/clearing.webp',title:'The clearing',alt:'Portrait in a yellow scarf'},{src:rootUrl+'assets/pigment.webp',title:'Ultramarine',alt:'Blue editorial eye makeup'},{src:rootUrl+'assets/prism.webp',title:'Heat prism',alt:'Vermilion light through glass'}],null,2);
 const close='</'+'script>';
 return slug==='arcflow-gallery'
  ? '<arcflow-gallery id="'+id+'" aria-label="Gallery" flow inline-video></arcflow-gallery>\n<script type="module">\nimport "'+rootUrl+slug+'/standalone.mjs";\nconst gallery = document.getElementById("'+id+'");\ngallery.items = '+media+';\ngallery.playIntro();\n'+close
  : '<div id="'+id+'"></div>\n<script type="module">\nimport { mount } from "'+rootUrl+slug+'/standalone.mjs";\nmount(document.getElementById("'+id+'"), '+media+');\n'+close;
}
studies.forEach(([slug,title,group,about],i)=>{
 const a=make('article','study');a.id=slug;a.dataset.group=group;
 const heading=make('header','study-head');
 const h=make('h2',null,title);h.id=slug+'-title';
 const npm='@brajesh31-dev/'+(slug==='arcflow-gallery'?slug:'arcflow-'+slug);
 const install='npm install '+npm+'@'+packageVersion,shadcn='npx shadcn@4.24.1 add '+rootUrl+'r/'+slug+'.json';
 heading.append(make('span','tag',labels[group]),h,make('code','identifier',slug==='arcflow-gallery'?'<arcflow-gallery>':npm),make('p','about',about));
 const host=make('div','demo');host.dataset.index=i;host.setAttribute('role','region');host.setAttribute('aria-labelledby',h.id);
 const tools=make('footer','card-tools'), lineWrap=make('div','cmd-line'), lineLabel=make('label',null,'Install'), line=make('input');line.id=slug+'-install';lineLabel.htmlFor=line.id;line.setAttribute('aria-label','Install '+title);line.readOnly=true;line.spellcheck=false;line.value=install;lineWrap.append(lineLabel,line);
 const actions=make('div','actions'), status=make('span','copy-status');status.role='status';
 const action=(label,value,primary=false)=>{
  const b=make('button','action'+(primary?' primary':''),label);b.type='button';b.setAttribute('aria-label',label+' for '+title);
  b.addEventListener('click',()=>copy(value,line,label.replace('Copy ','')+' copied.',status));return b;
 };
 const docs=make('a','action','Docs');docs.href=repo+'/tree/main/'+slug;
 actions.append(action('Copy npm',install,true),action('Copy shadcn',shadcn),action('Copy HTML',htmlFor(slug)),action('Copy AI prompt','Add '+title+' to my existing site as a live, accessible browser demo. Install only this component: '+install+'. Configure the @brajesh31-dev scope for https://npm.pkg.github.com first. Alternatively: '+shadcn+'. Use my local image and video assets, keyboard navigation, muted playback, and respect reduced motion. '+(slug==='arcflow-gallery'?'Use the arcflow-gallery custom element.':'Import mount(host, items) from '+npm+'.')),docs,status);
 tools.append(lineWrap,actions);a.append(heading,host,tools);list.append(a);cards.push(a);loadObserver.observe(host);visibleObserver.observe(host);
});
const filters=[...document.querySelectorAll('button[data-filter]')];
filters.forEach(b=>b.addEventListener('click',()=>{
 const selection=b.dataset.filter;
 for(const x of filters)x.setAttribute('aria-pressed',String(x===b));
 cards.forEach(a=>{a.hidden=selection!=='all'&&a.dataset.group!==selection;const d=a.querySelector('.demo');if(a.hidden)instances.get(d)?.setActive?.(false);else loadObserver.observe(d)});
}));
