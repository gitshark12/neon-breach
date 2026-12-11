import { WIDTH, FLOOR } from '../../js/config.js';

const fract = n => n - Math.floor(n);
function noise(n) { return fract(Math.sin(n*127.1+17.7)*43758.545); }

export function lab(c,camera,t,sector) {
  const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(Math.round(x),y,w,h);};
  box('#121326',0,0,WIDTH,270);
  box('#191a32',0,36,WIDTH,153);
  box('#202038',0,64,WIDTH,91);
  for (let i=Math.floor(camera*.19/56);i<Math.floor(camera*.19/56)+11;i++) {
    const x=i*56-camera*.19, n=noise(i);
    box('#252742',x,80+n*45|0,40,110);
    box('#171a32',x+14,88+n*45|0,17,91);
    for (let k=0;k<7;k++) box(k%3?'#34304d':'#565074',x+7,123+k*7,3,2);
  }
  for (let i=Math.floor(camera*.55/120);i<Math.floor(camera*.55/120)+6;i++) {
    const x=i*120-camera*.55;
    box('#121728',x,49,14,156);
    box('#313751',x+3,55,3,148);
    box('#252e48',x+22,92,78,101);
    box('#161c31',x+26,97,69,89);
    box('#1d354c',x+33,103,56,73);
    box('#293f58',x+36,107,2,62);
    if (sector.short==='CONTAINMENT' || sector.short==='REACTOR') {
      box('#182439',x+50,113,20,53);
      box(sector.color,x+56,124,7,22);
      box('#79aab5',x+60,119,2,37);
      for (let j=0;j<4;j++) box('#7595a7',x+42+j*13,105+(j*13+t*11)%63|0,2,2);
    } else {
      box('#394260',x+43,119,35,37);
      box('#1b2338',x+46,123,29,25);
      for (let j=0;j<5;j++) box(j%2?'#395b6c':'#587483',x+48,126+j*4,8+j*3,1);
    }
    box('#667387',x+38,181,50,3);
    box(sector.color,x+55,184,16,1);
  }
  for (let i=Math.floor(camera/96);i<Math.floor(camera/96)+7;i++) {
    const x=i*96-camera;
    box('#0a1021',x,38,96,9);box('#303750',x+1,40,94,2);
    box('#34445e',x+13,47,64,6);
    box(sector.color,x+20,50,49,(i+Math.floor(t*3))%17===0?1:2);
    box('#17223a',x,202,92,22);box('#2d3650',x,206,94,2);
    box('#0a1326',x+6,213,18,9);box('#0a1326',x+70,213,18,9);
    box('#343b53',x,FLOOR,95,5);box('#242b40',x,229,95,15);box('#171b2e',x,245,95,25);
    box('#4c5670',x+2,225,3,2);box('#4c5670',x+90,225,3,2);
    for(let j=0;j<9;j++) box('#252c42',x+8+j*9,248+j%3*3,5,1);
    box('#41546d',x+20,239,44,2);box(sector.color,x+65,239,7,2);
  }
}
