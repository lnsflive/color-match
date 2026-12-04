import { writeFileSync } from 'node:fs';
// Broad arcs stay legible at tab-icon sizes; colors are independent of the cycling game palette.
const point=angle=>`${(32+21*Math.cos(angle*Math.PI/180)).toFixed(2)} ${(32+21*Math.sin(angle*Math.PI/180)).toFixed(2)}`;
const arc=(start,end,color)=>`<path d="M${point(start)}A21 21 0 ${end-start>180?1:0} 1 ${point(end)}" fill="none" stroke="${color}" stroke-width="13"/>`;
const content=`<rect width="64" height="64" rx="12" fill="#131516"/>${arc(-75,195,'#e6ed9e')}${arc(210,270,'#00ffff')}`;
writeFileSync(new URL('../favicon.svg',import.meta.url),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${content}</svg>\n`);
