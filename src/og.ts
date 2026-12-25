import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import opentype from 'opentype.js';
import sharp from 'sharp';

// Hosts such as Vercel have no system fonts, so text is drawn as paths from a bundled font.
const require=createRequire(import.meta.url);
function load(name:string){
 const file=readFileSync(require.resolve('dejavu-fonts-ttf/ttf/'+name));
 return opentype.parse(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength));
}
const regular=load('DejaVuSans.ttf');
const bold=load('DejaVuSans-Bold.ttf');

export function ogSvg(amount:string):string{
 const text=(font:opentype.Font,value:string,x:number,y:number,size:number,fill:string)=>'<path fill="'+fill+'" d="'+font.getPath(value,x,y,size).toPathData(2)+'"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#ffffff"/><rect width="1200" height="16" fill="#14181c"/>'
  +text(bold,'Trimline',80,130,40,'#14181c')
  +text(bold,amount,74,370,Math.min(140,Math.floor(1040/bold.getAdvanceWidth(amount,1))),'#b23a0b')
  +text(regular,'potential annual LLM savings',80,460,42,'#14181c')
  +'<rect x="80" y="510" width="1040" height="2" fill="#14181c"/>'
  +text(regular,'A free cost report by Meterline',80,565,28,'#565e66')
  +'</svg>';
}
export const ogPng=(amount:string):Promise<Buffer>=>sharp(Buffer.from(ogSvg(amount))).png().toBuffer();
