import { FLOOR } from './config.js';
import { ARENA } from './level.js';
import { hostileShot } from './enemies.js';
import { hitPlayer } from './player.js';

export const bossSpawn = () => ({ boss:true,x:ARENA+344,y:FLOOR-59,w:61,h:59,hp:580,maxHp:580,
  active:false,dead:false,phase:1,clock:0,cycle:0,warning:null,flash:0,color:'#ff756d' });

export function updateBoss(world, dt) {
  const b=world.boss, p=world.player;
  if (!b.active || b.dead) return;
  b.flash=Math.max(0,b.flash-dt);
  if (b.phase===1 && b.hp<=b.maxHp/2) {
    b.phase=2;
    b.clock=0;
    b.warning=null;
    world.sound('phase');
  }
  b.clock+=dt;
  if (b.clock>=.55 && b.clock<1.35 && !b.warning) {
    const beam=b.phase===2 && b.cycle%2===0;
    b.warning={ beam, x:p.x+p.w/2-22 };
  }
  if (b.clock>=1.35 && b.warning) {
    if (b.warning.beam) {
      world.beam={x:b.warning.x,time:.3};
    } else {
      hostileShot(world,b.x-11,FLOOR-11,-(b.phase===2?226:155),0,15,b.color,12,11);
      if (b.phase===2) hostileShot(world,b.x-9,b.y+14,-181,38,13,'#ed93ff',9,5);
    }
    b.warning=null;
    world.sound('pulse');
  }
  if (b.clock>=(b.phase===2?2.12:2.72)) {
    b.clock=0;
    b.cycle++;
  }
  if (world.beam) {
    if (p.x+p.w>world.beam.x && p.x<world.beam.x+44) hitPlayer(world,19,world.beam.x+22);
    world.beam.time-=dt;
    if (world.beam.time<=0) world.beam=null;
  }
}
