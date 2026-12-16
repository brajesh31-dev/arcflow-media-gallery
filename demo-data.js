const asset=(name)=>globalThis.__ARCFLOW_INLINE_ASSETS__?.[name]??new URL('assets/'+name,document.baseURI).href;
const portrait=(id,title,alt,detail='Campaign still')=>({id,title,alt,detail,src:asset(id+'.webp')});
export const campaignItems=[
 portrait('mirage','Mirage','A model with mirrored glasses in bright mountain sun.'),
 portrait('cobalt','Cobalt shelter','A model framed by folded blue technical fabric.'),
 {...portrait('caustic','Glass in sunlight','Blue glass petals refract a vivid orange light.'),src:asset('tall-caustic.webp')},
 {...portrait('clearing','The clearing','A woman in a butter-yellow scarf looks up in sunlight.'),src:asset('tall-clearing.webp')},
 {...portrait('pigment','Ultramarine','A portrait with bold cobalt makeup around one eye.'),src:asset('tall-pigment.webp')},
 {...portrait('weather','Weather study','A model in a red jacket holds a wildflower.'),src:asset('tall-weather.webp')},
 {...portrait('prism','Heat prism','Dark amber light refracts through red acrylic.','Silent motion study'),type:'video',poster:asset('tall-ember.webp'),src:asset('ember-motion.mp4')},
 {...portrait('undertow','Undertow','A dancer floats in dark blue water.','Silent motion study'),type:'video',poster:asset('tall-undertow.webp'),src:asset('undertow.mp4')},
 portrait('bronze','Copper light','A freckled model in bronze light against crimson silk.')
];
export const fieldItems=[
 portrait('outpost','First light','A solitary weather station and its red door in the snow.'),
 portrait('meltwater','The meltwater cut','Teal meltwater winding among pale banks.'),
 portrait('ascent','Last ascent','A red cable car crosses a clouded alpine valley.'),
 portrait('granite','The dark face','A dark rock wall under a distant moon.'),
 portrait('stairs','Stair to nowhere','Rust-colored stairs on a limestone wall.'),
 {...portrait('cabin','Blue hour','A small cabin in a snowy blue-hour landscape.','Silent motion study'),type:'video',poster:asset('cabin.webp'),src:asset('blue-hour.mp4')}
];
