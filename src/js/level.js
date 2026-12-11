import { FLOOR } from './config.js';

export const ARENA = 24800;
export const END = ARENA + 448;
export const CHECKPOINT = 12500;
export const sectors = [
  { x:0, name:'Laboratory entrance', short:'ENTRANCE', color:'#56eadf', message:'A / D or arrows to run   ·   SPACE to jump' },
  { x:6200, name:'Containment chambers', short:'CONTAINMENT', color:'#77b3ff', message:'Jump energized panels · use the maintenance ledges' },
  { x:CHECKPOINT, name:'Research wing', short:'RESEARCH', color:'#dd8bfa', message:'Checkpoint online · J to shoot · K for melee' },
  { x:ARENA, name:'Reactor core', short:'REACTOR', color:'#ff947a', message:'Overseer X-01 · jump the shockwave · move off marked tiles' }
];
export const sectorAt = x => sectors.findLast(s => x >= s.x) || sectors[0];

export function layout() {
  const platforms = [], hazards = [], spawns = [], pickups = [], gates = [];
  for (let room=0; room<40; room++) {
    const x=room*620;
    if (room >= 2) spawns.push({ x:x+413+room%4*12, type:['Sentinel','Stalker','Wraith'][room%3] });
    if (room >= 10 && room%10 !== 0) {
      const width = 45 + room%4*10;
      hazards.push({ x:x+104, y:FLOOR-6, w:width, h:6 });
      platforms.push({ x:x+92, y:FLOOR-39-room%3*5, w:width+30, h:6 });
    }
    if (room >= 5 && room%3 === 1)
      spawns.push({ x:x+190, type:room%2 ? 'Stalker' : 'Wraith' });
    if (room%3 === 2) pickups.push({ x:x+550, y:FLOOR-15, w:12,h:12, used:false });
    if ([4,8,13,17,23,27,31,35,39].includes(room)) {
      const group = [spawns.at(-1)];
      if (room>=23 && spawns.at(-2).x>x) group.push(spawns.at(-2));
      gates.push({ x:x+599, group });
    }
  }
  spawns.unshift({ x:610, type:'Sentinel' });
  pickups.push({x:ARENA+42,y:FLOOR-15,w:12,h:12,used:false});
  return { platforms, hazards, spawns, pickups, gates };
}
