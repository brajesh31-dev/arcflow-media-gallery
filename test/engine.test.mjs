import test from 'node:test';
import assert from 'node:assert/strict';
import {mod,arcOffset,frameAt,snap,safeMediaUrl} from '../arcflow-gallery/engine.mjs';
test('wraps in both directions',()=>{assert.equal(mod(-1,6),5);assert.equal(mod(6,6),0);assert.equal(arcOffset(5,0,6),-1);assert.equal(arcOffset(0,5,6),1);assert.equal(mod(1,0),0)});
test('frames are symmetric and bounded',()=>{const l=frameAt(-2),r=frameAt(2);assert.equal(l.y,r.y);assert.equal(l.rotate,-r.rotate);assert.equal(frameAt(0).scale,1);assert.ok(frameAt(8).scale>0)});
test('projection is bounded and reduces motion',()=>{assert.equal(snap(2.30,.10,7),4);assert.equal(snap(2.30,.10,7,true),2);assert.equal(snap(2.30,.10,1),0)});
test('URL adapter rejects executable schemes',()=>{assert.equal(safeMediaUrl('javascript:alert(1)','https://example.test/'),'');assert.equal(safeMediaUrl('photo.webp','https://example.test/set/'),'https://example.test/set/photo.webp')});

import {introPose,INTRO_MS} from '../arcflow-gallery/intro.mjs';
test('intro builds a ring, gathers the stack, then reveals the strip',()=>{
 const t=(f)=>introPose(INTRO_MS*f,4,9);
 assert.equal(t(0).radius,0);assert.equal(t(0).mediaOpacity,0);
 assert.ok(t(.44).radius>.98);assert.ok(t(.44).opacity>.98);
 assert.ok(t(.79).radius<.05);
 assert.equal(t(1).opacity,0);assert.equal(t(1).mediaOpacity,1);assert.equal(t(1).spread,1);
});
