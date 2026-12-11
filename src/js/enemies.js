import { FLOOR } from './config.js';
import { hitPlayer } from './player.js';

const models = {
  Sentinel: { w:22,h:28,hp:39,color:'#ffae63' },
  Stalker: { w:21,h:23,hp:29,color:'#fb5a89' },
  Wraith: { w:25,h:15,hp:28,color:'#bba2ff' }
};
export function spawnEnemy(spawn) {
  const model=models[spawn.type];
  return { ...spawn,...model,home:spawn.x,y:FLOOR-model.h,
    hp:model.hp,dead:false,clock:0,cooldown:.7,face:-1,flash:0 };
}
export function hostileShot(world, x,y,vx,vy,damage,color,w=6,h=5) {
  world.shots.push({x,y,vx,vy,damage,color,w,h,ttl:3.2,friendly:false});
}
export function updateEnemy(world,e,dt) {
  const p=world.player, distance=p.x-e.x;
  if (Math.abs(distance)>380) return;
  e.clock+=dt;
  e.flash=Math.max(0,e.flash-dt);
  e.cooldown-=dt;
  e.face=Math.sign(distance)||1;
  if (e.type==='Sentinel') {
    e.x=e.home+Math.sin(e.clock*1.5)*23;
    if (Math.abs(distance)<205 && e.cooldown<=0) {
      hostileShot(world,e.x+e.w/2,e.y+13,e.face*154,0,10,e.color);
      e.cooldown=1.55;
    }
  } else if (e.type==='Stalker') {
    if (Math.abs(distance)<138 && Math.abs(distance)>13) e.x+=e.face*64*dt;
    if (Math.abs(distance)<24 && Math.abs(p.y+8-e.y)<23 && e.cooldown<=0) {
      hitPlayer(world,13,e.x);
      e.cooldown=.9;
    }
  } else {
    e.x=e.home+Math.sin(e.clock*2)*32;
    e.y=FLOOR-42+Math.sin(e.clock*3)*14;
    if (Math.abs(distance)<155 && e.cooldown<=0) {
      hostileShot(world,e.x+e.w/2,e.y+e.h,Math.max(-100,Math.min(100,distance*1.8)),108,9,e.color);
      e.cooldown=1.65;
    }
  }
}
