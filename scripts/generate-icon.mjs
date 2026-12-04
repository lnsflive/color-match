import { writeFileSync } from 'node:fs';
import { palette } from '../src/palette.js';
const color=palette[7].hex;
const point=(r,a)=>`${(32+r*Math.cos(a*Math.PI/180)).toFixed(2)} ${(32+r*Math.sin(a*Math.PI/180)).toFixed(2)}`;
let paths='';
for(let i=0;i<9;i++){
 const start=-109+i*40,end=start+38;
 paths+=`<path d="M${point(21,start)}A21 21 0 0 1 ${point(21,end)}L${point(9,end)}A9 9 0 0 0 ${point(9,start)}Z" fill="${i===0?color:'#59615b'}"/>`;
}
const handles=`<path d="M0 9L7 16V48L0 55ZM64 9L57 16V48L64 55Z" fill="${color}"/>`;
writeFileSync(new URL('../favicon.svg',import.meta.url),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#131516"/>${handles}${paths}<circle cx="32" cy="32" r="4" fill="${color}"/></svg>\n`);
