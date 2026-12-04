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
test('intervals and palette match the original Unity reference',()=>{
 assert.equal(interval(0),1000);assert.equal(interval(8),344);assert.equal(palette.length,8);assert.equal(palette[6].hex,'#ff9300');assert.equal(palette[7].hex,'#4f1889');
});
