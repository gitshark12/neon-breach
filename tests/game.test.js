import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP, FLOOR } from '../src/js/config.js';
import { crew } from '../src/js/characters.js';
import { Game } from '../src/js/game.js';
import { ARENA, CHECKPOINT } from '../src/js/level.js';
import { hitPlayer } from '../src/js/player.js';
import { Sound } from '../src/js/audio.js';

const frames=(g,n,input={})=>{for(let i=0;i<n;i++) g.update(input,STEP);};

test('Roster has five distinct health, speed, ranged and melee stats',()=>{
  assert.equal(crew.length,5);
  for(const key of ['name','color','hp','speed','shot','blade','weapon'])
    assert.equal(new Set(crew.map(c=>c[key])).size,5,key);
});
test('Running, jumping and landing on a maintenance ledge',()=>{
  const g=new Game(crew[0]);
  const ledge=g.level.platforms[0];
  g.enemies=[];
  g.level.hazards=[];
  g.player.x=ledge.x-10;
  frames(g,1,{jump:true,right:true});
  assert.ok(g.player.vy<0);
  frames(g,15,{right:true});
  frames(g,40);
  assert.equal(g.player.y+g.player.h,ledge.y);
  assert.ok(g.player.grounded);
});
test('Shoot resolves projectile damage and melee uses pilot reach',()=>{
  const g=new Game(crew[1]), e=g.enemies[0];
  g.player.x=e.x-65;
  frames(g,1,{fire:true});
  frames(g,16);
  assert.equal(e.hp,39-g.spec.shot);
  g.player.x=e.x-36;
  frames(g,1,{melee:true});
  assert.ok(e.dead);
  assert.equal(g.score,100);
});
test('Enemy movement and attacks are distinct',()=>{
  const g=new Game(crew[0]);
  const [sentinel,stalker,wraith]=['Sentinel','Stalker','Wraith'].map(type=>g.enemies.find(e=>e.type===type));
  g.player.x=sentinel.x-160;
  frames(g,55);
  assert.ok(sentinel.x!==sentinel.home);
  assert.ok(g.shots.some(s=>!s.friendly && s.vy===0));
  g.player.x=stalker.x-60;
  frames(g,52);
  assert.ok(stalker.x<stalker.home-20);
  assert.ok(g.player.hp<g.spec.hp);
  g.player.x=wraith.x-100;
  g.player.push=0;
  frames(g,44);
  assert.ok(wraith.y<FLOOR-15);
  assert.ok(g.shots.some(s=>!s.friendly && s.vy>0));
});
test('Hazards, temporary immunity, healing, checkpoint and both restart paths',()=>{
  const g=new Game(crew[0]), h=g.level.hazards[0];
  g.player.x=h.x+6;
  frames(g,1);
  const after=g.player.hp;
  assert.equal(after,g.spec.hp-12);
  hitPlayer(g,90,h.x);
  assert.equal(g.player.hp,after);
  const item=g.level.pickups[0];
  g.player.x=item.x+1;
  g.player.y=FLOOR-g.player.h;
  frames(g,1);
  assert.equal(g.player.hp,g.spec.hp);
  assert.ok(item.used);
  g.score=330;
  g.player.x=CHECKPOINT+1;
  g.player.push=0;
  frames(g,1);
  assert.ok(g.checkpoint);
  g.player.iFrames=0;
  hitPlayer(g,1000,g.player.x+1);
  frames(g,40);
  assert.equal(g.state,'gameover');
  g.reset(true);
  assert.equal(g.player.x,CHECKPOINT+10);
  assert.equal(g.score,330);
  assert.equal(g.state,'playing');
  g.reset();
  assert.equal(g.player.x,36);
  assert.equal(g.score,0);
  assert.equal(g.elapsed,0);
});
test('Overseer warns before firing and adds its targeted beam in phase two',()=>{
  const g=new Game(crew[0]);
  g.player.x=ARENA+9;
  frames(g,50);
  assert.equal(g.boss.phase,1);
  assert.equal(g.boss.warning?.beam,false);
  frames(g,45);
  assert.ok(g.shots.some(s=>s.w===12));
  g.damage(g.boss,290);
  frames(g,45);
  assert.equal(g.boss.phase,2);
  assert.equal(g.boss.warning?.beam,true);
  frames(g,38);
  assert.ok(g.beam);
});
test('Audio waits for unlock, plays effects, mutes and handles unavailable Web Audio',async()=>{
  let created=0, tones=0;
  const ctx={state:'suspended',currentTime:0,destination:{},
    async resume(){this.state='running';},
    createGain(){return {gain:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};},
    createOscillator(){return {frequency:{value:0},connect(){},start(){tones++;},stop(){}};}
  };
  const sound=new Sound(()=>{created++;return ctx;});
  sound.tick();
  sound.play('jump');
  assert.equal(created,0);
  await sound.unlock();
  sound.play('jump');
  assert.equal(tones,3);
  sound.tick();
  assert.equal(tones,5);
  assert.equal(sound.toggle(),true);
  assert.equal(sound.mix.gain.value,0);
  sound.play('jump');
  assert.equal(tones,5);
  assert.equal(sound.toggle(),false);
  sound.play('victory');
  assert.equal(tones,10);
  const unavailable=new Sound(()=>{throw Error('Unavailable');});
  await unavailable.unlock();
  assert.equal(unavailable.ready(),false);
});

for(const spec of crew) test('Full keyboard-intent clear with '+spec.name,t=>{
  const g=new Game(spec);
  let reachedPhaseTwo=false;
  for(let i=0;i<60*330 && g.state==='playing';i++) {
    const p=g.player, b=g.boss;
    const gate=g.level.gates.find(v=>v.x>p.x && v.group.some(s=>!s.enemy.dead));
    const guards=gate?.group.map(s=>s.enemy).filter(e=>!e.dead)??[];
    const target=guards.length && gate.x-p.x<235?guards.reduce((a,e)=>Math.abs(e.x-p.x)<Math.abs(a.x-p.x)?e:a):null;
    const hazard=g.level.hazards.find(h=>h.x>=p.x && h.x-p.x<31);
    const airborne=target?.type==='Wraith';
    let right=!target || target.x-p.x>(airborne?45:spec.reach-5), left=target && p.x-target.x>5;
    let jump=Boolean(hazard || (airborne && i%54===0));
    if(b.active) {
      right=p.x<b.x-Math.min(43,spec.reach-7);
      left=false;
      if(b.warning?.beam && p.x>=b.warning.x-21 && p.x<b.warning.x+48) {
        right=p.x<b.x-69;
        left=!right;
      }
      if(g.beam && p.x>=g.beam.x-20 && p.x<g.beam.x+44) {
        right=p.x<b.x-55;
        left=!right;
      }
      if(!right && !left && p.face<0) right=true;
      jump=g.shots.some(s=>!s.friendly && s.y>=FLOOR-12 && s.x>p.x && s.x-p.x<51);
    }
    g.update({right,left,jump,fire:true,melee:true},STEP);
    reachedPhaseTwo ||= b.phase===2;
  }
  assert.equal(g.state,'victory','x='+Math.round(g.player.x)+' hp='+g.player.hp+' boss='+g.boss.hp+' t='+g.elapsed);
  assert.ok(g.checkpoint && reachedPhaseTwo && g.score>=2400);
  t.diagnostic(spec.name+' cleared in '+g.elapsed.toFixed(1)+' s');
  assert.ok(g.elapsed>=180 && g.elapsed<=300,'clear time '+g.elapsed);
});
