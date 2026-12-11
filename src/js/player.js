import { FLOOR } from './config.js';
import { move, overlap } from './physics.js';

export function pilot(spec,x) {
  return { spec,x,y:FLOOR-28,w:15,h:28,vx:0,vy:0,hp:spec.hp,face:1,grounded:true,iFrames:0,
    jumpBuffer:0,coyote:0,shotTime:0,bladeTime:0,poseTime:0,pose:'idle',push:0 };
}

export function hitPlayer(world, damage, source) {
  const p=world.player;
  if (p.iFrames || p.hp<=0) return;
  p.hp=Math.max(0,p.hp-damage);
  p.push=p.x<source ? -115 : 115;
  p.vy=-126;
  p.iFrames=.85;
  p.pose='hurt';
  p.poseTime=.3;
  world.sound('hurt');
}

export function updatePilot(world, input, dt, left, right) {
  const p=world.player;
  for (const timer of ['iFrames','shotTime','bladeTime','poseTime','jumpBuffer','coyote'])
    p[timer]=Math.max(0,p[timer]-dt);
  const direction=Number(input.right || false)-Number(input.left || false);
  if (direction) p.face=direction;
  p.push *= .86;
  p.vx=direction*p.spec.speed+p.push;
  if (p.grounded) p.coyote=.09;
  if (input.jump) p.jumpBuffer=.12;
  if (p.jumpBuffer && p.coyote) {
    p.vy=-270;
    p.jumpBuffer=p.coyote=0;
    world.sound('jump');
  }
  move(p,dt,world.level.platforms,left,right);
  if (input.fire && !p.shotTime) {
    p.shotTime=p.spec.rate;
    p.pose='shoot';
    p.poseTime=.14;
    const length=p.spec.name==='Nova'?13:p.spec.name==='Titan'?9:5;
    world.shots.push({ x:p.x+(p.face>0?p.w+1:-length-1), y:p.y+12, w:length,h:p.spec.name==='Titan'?5:3,
      vx:p.face*p.spec.bolt,vy:0,ttl:1.35,damage:p.spec.shot,friendly:true,color:p.spec.color });
    world.sound('shoot');
  }
  if (input.melee && !p.bladeTime) {
    p.bladeTime=.42;
    p.pose='melee';
    p.poseTime=.2;
    const swing={ x:p.face>0?p.x+p.w-4:p.x-p.spec.reach+4, y:p.y-9, w:p.spec.reach,h:39 };
    for (const target of world.targets()) {
      if (overlap(swing,target)) world.damage(target,p.spec.blade);
    }
    world.sound('melee');
  }
  if (!p.poseTime) p.pose=!p.grounded?'jump':direction?'run':'idle';
}
