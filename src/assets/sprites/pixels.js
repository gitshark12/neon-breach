// Pixel glyphs and articulated suits authored for Neon Breach.
export const emblems = [
  ['00111100','01122110','11122211','11221111','11122211','01122110','00111100'],
  ['10000001','11000011','01100110','00122100','00122100','01111110','00111100'],
  ['11111111','11111111','11222211','11111111','11111111','01111110','00111100'],
  ['00111100','01111110','11222211','12222221','01111110','00111100','00011000'],
  ['00011000','00111100','01222210','12222221','01111110','00111100','00011000']
];
export function suit(ctx,p,id,time) {
  const x=Math.round(p.x+p.w/2), y=Math.round(p.y);
  const stride=p.pose==='run'?Math.round(Math.sin(time*23)*4):p.pose==='jump'?3:0;
  const armor=p.spec.color;
  ctx.save();
  ctx.translate(x,y+(p.pose==='idle'?Math.floor(time*3)%2:0));
  ctx.scale(p.face||1,1);
  if (p.pose==='death') { ctx.translate(0,25); ctx.rotate(Math.PI/2); ctx.translate(0,-25); }
  if (p.iFrames && Math.floor(time*24)%2) ctx.globalAlpha=.52;
  const rect=(color,a,b,w,h)=>{ctx.fillStyle=color;ctx.fillRect(a,b,w,h);};
  const heavy=id===2?2:0;
  rect('#090d18',-9-heavy,7,17+heavy*2,15);
  rect('#202b49',-6,17,13,8);
  rect('#455371',-6-stride,22,5,6);
  rect('#778da7',2+stride,21,5,7);
  rect(armor,-7-stride,27,7,2);
  rect(armor,1+stride,27,7,2);
  rect(armor,-7-heavy,8,13+heavy*2,7);
  rect('#a9b8ca',-4,9,7,2);
  rect('#23324c',-4,12,8,7);
  rect(armor,0,14,4,3);
  rect('#0e1423',-9-heavy,10,4,10);
  rect('#56728c',5,11,5,6);
  rect('#111929',8,11,8+id,5);
  rect(armor,11,12,5+id,2);
  if (p.pose==='shoot') {
    rect('#fff6d2',18+id,11,8,3);
    rect(armor,20+id,9,4,7);
  }
  if (p.pose==='melee') {
    rect(armor,9,4,p.spec.reach*.65,2);
    rect('#effffb',13,1,p.spec.reach*.5,2);
    rect(armor,18,18,p.spec.reach*.28,2);
  }
  emblems[id].forEach((row,dy)=>[...row].forEach((dot,dx)=>{
    if (dot!=='0') rect(dot==='2'?'#e6fffa':armor,dx-4,dy-1,1,1);
  }));
  if (p.pose==='hurt') rect('#fff',-3,9,6,4);
  ctx.restore();
}
