import { STEP } from './config.js';
import { crew } from './characters.js';
import { Game } from './game.js';
import { Sound } from './audio.js';
import { render } from './render.js';
import { drawMenu } from './ui.js';

const canvas=document.querySelector('#screen'), overlay=document.querySelector('#overlay');
const ctx=canvas.getContext('2d',{alpha:false});
if(ctx) boot();
else overlay.textContent='This browser could not initialize Canvas 2D.';

function boot() {
  const sound=new Sound(), mute=document.querySelector('#mute'), keys=new Set();
  const gameplayKeys=new Set(['KeyA','KeyD','ArrowLeft','ArrowRight','Space','KeyJ','KeyK']);
  let jump=false, mode, game=create(crew[0]), last=0, accumulator=0;
  function create(spec) { return new Game(spec,name=>sound.play(name)); }
  function show(next) {
    mode=next;
    accumulator=0;
    keys.clear();
    jump=false;
    drawMenu(overlay,mode,game);
    if(mode==='playing' && document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }
  function toggle() {
    sound.unlock();
    const muted=sound.toggle();
    mute.textContent=muted?'Audio off':'Audio on';
    mute.setAttribute('aria-pressed',String(muted));
  }
  function activate(action) {
    sound.unlock();
    if(action.startsWith('pilot-')) {
      game=create(crew[Number(action.slice(6))]);
      show('playing');
    } else if(action==='resume') show('playing');
    else if(action==='retry' || action==='new') {
      game.reset(action==='retry');
      show('playing');
    } else show(action);
  }
  overlay.addEventListener('click',event=>{
    const action=event.target.closest('button')?.dataset.action;
    if(action) activate(action);
  });
  mute.addEventListener('click',toggle);
  window.addEventListener('keydown',event=>{
    const key=event.code;
    if(mode==='playing' && gameplayKeys.has(key)) {
      event.preventDefault();
      keys.add(key);
      if(key==='Space' && !event.repeat) jump=true;
    }
    if(event.repeat) return;
    if(key==='KeyM') toggle();
    if(key==='Escape' && ['playing','paused'].includes(mode)) show(mode==='playing'?'paused':'playing');
    if(key==='KeyR' && ['playing','paused','gameover','victory'].includes(mode))
      activate(mode==='victory'?'new':'retry');
  });
  window.addEventListener('keyup',event=>keys.delete(event.code));
  const suspend=()=>{
    keys.clear();
    if(mode==='playing') show('paused');
  };
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) suspend();});
  function frame(now) {
    const dt=Math.min(.1,(now-last)/1000);
    last=now;
    if(mode==='playing' || mode==='dying') {
      accumulator+=dt;
      while(accumulator>=STEP) {
        accumulator-=STEP;
        game.update({
          left:keys.has('KeyA')||keys.has('ArrowLeft'),right:keys.has('KeyD')||keys.has('ArrowRight'),
          jump,fire:keys.has('KeyJ'),melee:keys.has('KeyK')
        },STEP);
        jump=false;
        if(game.state!==mode) { show(game.state); break; }
      }
      sound.tick();
    }
    render(ctx,game,now/1000,['title','controls','select'].includes(mode));
    requestAnimationFrame(frame);
  }
  show('title');
  requestAnimationFrame(frame);
}
