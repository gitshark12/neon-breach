import { WIDTH, HEIGHT, FLOOR, clamp } from './config.js';
import { ARENA, END, CHECKPOINT, sectorAt, sectors } from './level.js';
import { crew } from './characters.js';
import { lab } from '../assets/backgrounds/lab.js';
import { suit } from '../assets/sprites/pixels.js';

function robot(c,o,t) {
  const x=Math.round(o.x),y=Math.round(o.y);
  const draw=(color,a,b,w,h)=>{c.fillStyle=color;c.fillRect(x+a,y+b,w,h);};
  const light=o.flash?'#fff8f1':o.color;
  if(o.type==='Wraith') {
    draw('#1b1932',0,4,26,9); draw('#575777',4,1,17,9);
    draw(light,6,4,13,3); draw('#f2eeff',11,4,4,3);
    draw(light,2,12,4,Math.floor(t*16)%4+1);draw(light,20,12,4,3);
  } else if(o.type==='Stalker') {
    draw('#191529',1,8,20,13);draw('#753950',4,4,13,13);
    draw(light,1,7,7,3);draw(light,14,9,6,2);
    draw('#bc7591',3,16+Math.floor(t*12)%3,6,7);draw('#763a56',14,16,6,7);
    draw('#ff90b8',8,3,7,4);draw('#2b2035',8,7,4,2);
  } else if(o.boss) {
    draw('#070c18',0,8,61,51);draw('#4d3c58',10,6,42,45);
    draw('#87758a',21,0,23,15);draw(light,24,5,17,4);
    draw('#a46373',2,15,19,24);draw('#a46373',42,15,19,24);
    draw('#f2a4a6',4,15,15,3);draw('#f2a4a6',44,15,15,3);
    draw('#2c2244',20,23,25,20);draw(light,25,26,14,14);draw('#fff7d4',29,30,6,6);
    draw('#665a79',6,45,15,14);draw('#665a79',44,45,13,14);
    if(o.phase===2) {draw('#d992ff',16,0,3,9);draw('#d992ff',48,0,3,9);}
  } else {
    draw('#201e2d',2,3,18,24);draw('#686176',4,1,15,16);
    draw('#302942',6,7,13,13);draw(light,4,5,12,3);
    draw('#94828b',0,11,9,5);draw('#322b41',0,17,9,4);
    draw('#514e62',1,22,8,6);draw('#726477',13,20,7,8);
  }
}
export function render(c,g,t,menu) {
  c.imageSmoothingEnabled=false;
  const camera=menu?t*12:g.camera;
  const sector=sectorAt(g.player.x);
  lab(c,camera,t,sector);
  if(menu) {
    suit(c,{...g.player,x:342,y:FLOOR-57,w:15,pose:'idle'},0,t);
    suit(c,{...g.player,x:376,y:FLOOR-57,w:15,pose:'idle',spec:crew[1]},1,t);
    return;
  }
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
  const label=(value,x,y,color='#efffff')=>{c.fillStyle=color;c.font='8px monospace';c.fillText(value,x,y);};
  const visible=o=>o.x+(o.w??40)>=camera && o.x<camera+WIDTH;
  c.save();c.translate(-Math.round(camera),0);
  for(const o of g.level.platforms.filter(visible)) {
    rect('#57667e',o.x,o.y,o.w,5);rect(sector.color,o.x+3,o.y,o.w-6,1);
    rect('#272c45',o.x+8,o.y+5,o.w-16,4);
  }
  for(const h of g.level.hazards.filter(visible)) {
    rect('#6b334e',h.x,h.y,h.w,h.h);
    for(let x=0;x<h.w-4;x+=7) rect('#ff8c7b',h.x+x+2,h.y-((x+Math.floor(t*40))%5),3,5);
  }
  for(const gate of g.level.gates.filter(visible)) {
    if(gate.group.every(s=>s.enemy.dead)) continue;
    rect('#321528',gate.x-2,75,5,FLOOR-75);
    for(let y=76;y<FLOOR;y+=8) rect('#ff7687',gate.x,y+Math.floor(t*20)%5,2,3);
    label('SECURITY LOCK',gate.x-67,85,'#ffa0a8');
  }
  for(const item of g.level.pickups.filter(visible)) {
    if(item.used) continue;
    const y=item.y+Math.round(Math.sin(t*5)*3);
    rect('#184145',item.x,y,12,12);rect('#6ef4e5',item.x+5,y+2,2,8);rect('#6ef4e5',item.x+2,y+5,8,2);
  }
  if(visible({x:CHECKPOINT,w:24})) {
    rect('#28374b',CHECKPOINT,FLOOR-35,15,35);rect(g.checkpoint?'#80ffc1':'#e9a872',CHECKPOINT+4,FLOOR-30,7,12);
  }
  for(const s of sectors.filter(visible)) label(s.short,s.x+19,70,s.color);
  for(const e of g.enemies.filter(visible)) if(!e.dead && !g.boss.active) robot(c,e,t);
  if(g.boss.active && !g.boss.dead) robot(c,g.boss,t);
  if(g.boss.warning?.beam) {
    const x=g.boss.warning.x;
    c.globalAlpha=.25+Math.sin(t*25)**2*.3;rect('#ec629d',x,45,44,179);c.globalAlpha=1;
    label('MOVE',x+11,211,'#fff0c7');
  } else if(g.boss.warning) {
    for(let x=ARENA;x<g.boss.x;x+=13) rect('#ffaa81',x,FLOOR-4,6,2);
    label('SHOCKWAVE',g.boss.x-66,FLOOR-9,'#ffc99e');
  }
  if(g.beam) {rect('#f365ad',g.beam.x,44,44,180);rect('#fff2cb',g.beam.x+17,44,10,180);}
  for(const s of g.shots.filter(visible)) {rect(s.color,s.x,s.y,s.w,s.h);rect('#fff2dc',s.x+1,s.y+1,Math.max(1,s.w-2),1);}
  for(const bit of g.particles) rect(bit.color,bit.x,bit.y,2,2);
  suit(c,g.state==='dying'?{...g.player,pose:'death'}:g.player,crew.indexOf(g.spec),t);
  c.restore();

  rect('#090e1d',0,0,WIDTH,37);rect('#0a1020',0,HEIGHT-24,WIDTH,24);
  label(g.spec.name.toUpperCase(),13,12,g.spec.color);
  rect('#303b54',13,17,117,6);rect(g.spec.color,13,17,117*g.player.hp/g.spec.hp,6);
  label(String(g.player.hp)+' / '+g.spec.hp,134,23);
  label('SCORE '+String(g.score).padStart(5,'0'),211,14);
  label(sector.short,369,14,sector.color);
  rect('#344057',369,20,97,3);rect(sector.color,369,20,97*clamp(g.player.x/END,0,1),3);
  if(g.boss.active) {
    label('OVERSEER X-01 / PHASE '+g.boss.phase,153,33,g.boss.color);
    rect('#573049',284,28,78,4);rect(g.boss.color,284,28,78*g.boss.hp/g.boss.maxHp,4);
  }
  label(g.notice?'CHECKPOINT SAVED':sector.message,13,261,g.notice?'#91ffc4':'#aebad0');
}
