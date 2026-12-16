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
const main=(host,items)=>{const a=document.createElement('arcflow-gallery');a.setAttribute('aria-label','Arcflow Media Gallery');host.append(a);a.items=items;a.selectedIndex=Math.min(4,items.length-1)};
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
const list=document.querySelector('#studies'), labels={flagship:'Flagship',first:'First set',second:'Second set'};
const cards=[];
const make=(tag,cl,text)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(text)e.textContent=text;return e};
const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){mountStudy(e.target);io.unobserve(e.target)}},{rootMargin:'300px'});
function mountStudy(el){
 if(el.dataset.state)return;
 const i=+el.dataset.index,[slug,,group,,mount]=studies[i];
 const set=(i%3===0&&i>0)?fieldItems:campaignItems; const n=set.length,offset=i===0?0:(i*3)%n;
 const rotated=set.slice(offset).concat(set.slice(0,offset));
 const items=(group==='flagship'?rotated:rotated.slice(0,7)).map(x=>({...x}));
 try{mount(el,items);el.dataset.state='ready'}catch(err){el.dataset.state='error';el.append(make('p','error','This study could not load.'));console.error(slug,err)}
}
studies.forEach(([slug,title,group,about],i)=>{
 const a=make('article');a.id=slug;a.dataset.group=group;
 const heading=make('div','study-head');const h=make('h2',null,title);h.id=slug+'-title';
 heading.append(make('span','ix',String(i+1).padStart(2,'0')),h,make('span','tag',labels[group]));
 const host=make('div','demo');host.dataset.index=i;host.setAttribute('role','region');host.setAttribute('aria-labelledby',h.id);
 a.append(heading,make('p','about',about),host);list.append(a);cards.push(a);io.observe(host);
});
mountStudy(cards[0].querySelector('.demo'));
const filters=[...document.querySelectorAll('button[data-filter]')];
filters.forEach(b=>b.addEventListener('click',()=>{
 const selection=b.dataset.filter;
 for(const x of filters)x.setAttribute('aria-pressed',String(x===b));
 cards.forEach(a=>{a.hidden=selection!=='all'&&a.dataset.group!==selection;if(!a.hidden)io.observe(a.querySelector('.demo'))});
}));
