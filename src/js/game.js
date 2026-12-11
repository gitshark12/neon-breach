import { WIDTH, clamp } from './config.js';
import { bossSpawn, updateBoss } from './boss.js';
import { spawnEnemy, updateEnemy } from './enemies.js';
import { ARENA, END, CHECKPOINT, layout } from './level.js';
import { overlap } from './physics.js';
import { hitPlayer, pilot, updatePilot } from './player.js';

export class Game {
  constructor(spec, sound=()=>{}) {
    this.spec=spec;
    this.sound=sound;
    this.checkpoint=false;
    this.savedScore=0;
    this.elapsed=0;
    this.reset();
  }
  reset(retry=false) {
    if (!retry) {
      this.checkpoint=false;
      this.savedScore=0;
      this.elapsed=0;
    }
    this.level=layout();
    this.enemies=this.level.spawns.map(spawn=>{
      const enemy=spawnEnemy(spawn);
      spawn.enemy=enemy;
      return enemy;
    });
    this.boss=bossSpawn();
    this.player=pilot(this.spec,this.checkpoint?CHECKPOINT+10:36);
    this.shots=[];
    this.particles=[];
    this.beam=null;
    this.score=this.savedScore;
    this.camera=clamp(this.player.x-145,0,END-WIDTH);
    this.state='playing';
    this.notice=retry && this.checkpoint ? 2.7 : 0;
    this.death=0;
  }
  targets() {
    return this.boss.active ? [this.boss] : this.enemies.filter(e=>!e.dead);
  }
  damage(target, power) {
    if (target.dead) return;
    target.hp=Math.max(0,target.hp-power);
    target.flash=.1;
    if (target.hp) return;
    target.dead=true;
    this.score+=target.boss?1500:100;
    for (let i=0;i<18;i++) {
      const angle=i*2.39996;
      this.particles.push({x:target.x+target.w/2,y:target.y+target.h/2,vx:Math.cos(angle)*(25+i*5),
        vy:Math.sin(angle)*(25+i*5),ttl:.3+i*.02,color:target.color});
    }
    this.sound('break');
    if (target.boss) {
      this.state='victory';
      this.sound('victory');
    }
  }
  update(input,dt) {
    if (this.state==='dying') {
      this.death+=dt;
      if (this.death>.55) this.state='gameover';
    }
    if (this.state!=='playing') return;
    this.elapsed+=dt;
    this.notice=Math.max(0,this.notice-dt);
    const p=this.player, b=this.boss;
    const gate=this.level.gates.find(g=>g.x>p.x && g.group.some(s=>!s.enemy.dead));
    const limit=b.active?b.x+1:Math.min(gate?.x??END,END);
    updatePilot(this,input,dt,b.active?ARENA:0,limit);
    if (p.x>=CHECKPOINT && !this.checkpoint) {
      this.checkpoint=true;
      this.savedScore=this.score;
      p.hp=p.spec.hp;
      this.notice=2.7;
      this.sound('pickup');
    }
    if (p.x>=ARENA && !b.active) {
      b.active=true;
      this.shots=[];
      this.sound('phase');
    }
    for (const hazard of this.level.hazards) {
      if (overlap(p,hazard)) hitPlayer(this,12,hazard.x+hazard.w/2);
    }
    for (const item of this.level.pickups) {
      if (!item.used && p.hp<p.spec.hp && overlap(p,item)) {
        p.hp=Math.min(p.spec.hp,p.hp+30);
        item.used=true;
        this.score+=25;
        this.sound('pickup');
      }
    }
    for (const enemy of this.enemies) {
      if (enemy.dead || b.active) continue;
      updateEnemy(this,enemy,dt);
      if (overlap(p,enemy)) hitPlayer(this,10,enemy.x);
    }
    updateBoss(this,dt);
    for (const shot of this.shots) {
      shot.x+=shot.vx*dt;
      shot.y+=shot.vy*dt;
      shot.ttl-=dt;
      if (shot.ttl<=0 || shot.y>=224) { shot.ttl=0; continue; }
      if (shot.friendly) {
        const target=this.targets().find(e=>!e.dead && overlap(e,shot));
        if (target) { this.damage(target,shot.damage); shot.ttl=0; }
      } else if (overlap(p,shot)) {
        hitPlayer(this,shot.damage,shot.x);
        shot.ttl=0;
      }
    }
    this.shots=this.shots.filter(s=>s.ttl>0);
    for (const bit of this.particles) {
      bit.ttl-=dt;
      bit.x+=bit.vx*dt;
      bit.y+=bit.vy*dt;
      bit.vy+=150*dt;
    }
    this.particles=this.particles.filter(bit=>bit.ttl>0);
    if (p.hp<=0 && this.state==='playing') this.state='dying';
    this.camera=clamp(b.active?END-WIDTH:p.x-145,0,END-WIDTH);
  }
}
