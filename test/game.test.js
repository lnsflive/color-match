import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialState, start, cycle, match, interrupt, interval } from '../src/game.js';
import { palette } from '../src/palette.js';
test('first tap locks the current color and advances one sector',()=>{
 const state=match(start(8,()=>0.2));assert.equal(state.target,1);assert.equal(state.completed,1);assert.equal(state.active,null);assert.deepEqual(state.history,[]);
});
test('cycling avoids the previous three colors, then permits older colors',()=>{
 let state=start(8,()=>0);const seen=[state.active];
 for(let i=0;i<7;i++){const before=state.history.slice(-3);state=cycle(state,8,()=>0);assert(!before.includes(state.active));seen.push(state.active);}
 assert.deepEqual(seen,[0,1,2,3,0,1,2,3]);
});
test('matching all nine sectors wins and no further input or timer can change the game',()=>{
 let state=start(8,()=>0);
 for(let i=0;i<9;i++){assert.equal(state.phase,'playing');if(i>0)state=cycle(state,8,()=>0);state=match(state);assert.equal(state.completed,i+1);}
 assert.equal(state.phase,'won');assert.equal(match(state),state);assert.equal(cycle(state,8),state);
});
test('wrong colors and an uncolored fresh sector end the game without advancing',()=>{
 let state=match(start(8,()=>0));let wrong=cycle(state,8,()=>0.5);assert.equal(match(wrong).phase,'lost');assert.equal(match(wrong).completed,1);assert.equal(match(state).phase,'lost');
});
test('interrupting a live round ends it permanently, while other phases are unchanged',()=>{
 const playing=match(start(8,()=>0));const stopped=interrupt(playing);assert.equal(stopped.phase,'interrupted');assert.equal(match(stopped),stopped);assert.equal(cycle(stopped,8),stopped);assert.equal(interrupt(stopped),stopped);assert.equal(stopped.completed,1);assert.equal(stopped.target,playing.target);
 for(const phase of ['idle','lost','won']){const state={...initialState(),phase};assert.equal(interrupt(state),state);}
});
test('intervals and color identities preserve the original Unity rules',()=>{
 assert.equal(interval(0),1000);assert.equal(interval(8),344);assert.equal(palette.length,8);assert.equal(palette[6].hex,'#ff9300');assert.equal(palette[7].name,'Purple');
});

test('all game colors remain visible against the dark game background',()=>{
 const luminance=hex=>hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255).map(c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4).reduce((sum,c,i)=>sum+c*[0.2126,0.7152,0.0722][i],0);
 const background=luminance('#131516');
 for(const color of palette)assert((luminance(color.hex)+0.05)/(background+0.05)>=4.5,`${color.name} is too dark`);
});
