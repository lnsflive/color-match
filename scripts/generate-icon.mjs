import { readFileSync, writeFileSync } from 'node:fs';
import { palette } from '../src/palette.js';
const point = (r,a) => `${(32+r*Math.cos(a*Math.PI/180)).toFixed(2)} ${(32+r*Math.sin(a*Math.PI/180)).toFixed(2)}`;
let paths='';
for(let i=0;i<9;i++){
 const start=-110+i*40,end=start+40;
 paths+=`<path d="M${point(26,start)}A26 26 0 0 1 ${point(26,end)}L${point(11,end)}A11 11 0 0 0 ${point(11,start)}Z" fill="${palette[i]?.hex || '#424945'}" stroke="#131516" stroke-width="1.2"/>`;
}
const content=`<rect width="64" height="64" rx="14" fill="#131516"/>${paths}`;
writeFileSync(new URL('../favicon.svg',import.meta.url),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${content}</svg>\n`);
const html=new URL('../index.html',import.meta.url);
writeFileSync(html,readFileSync(html,'utf8').replace(/(<a class="wordmark"[^>]*>)<svg.*?<\/svg>/s,`$1<svg viewBox="0 0 64 64" aria-hidden="true">${content}</svg>`));
