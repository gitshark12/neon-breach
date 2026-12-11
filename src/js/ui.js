import { VERSION } from './config.js';
import { crew } from './characters.js';
import { suit } from '../assets/sprites/pixels.js';

const page = (title, copy, actions) => '<div class="panel"><h2>'+title+'</h2><p>'+copy+
  '</p><div class="actions">'+actions+'</div></div>';
const button = (action,text,primary=false) => '<button '+(primary?'class="primary" ':'')+
  'data-action="'+action+'">'+text+'</button>';

export function drawMenu(overlay,mode,game) {
  if(mode==='playing' || mode==='dying') { overlay.replaceChildren(); return; }
  if(mode==='title') {
    overlay.innerHTML='<div class="panel"><p class="eyebrow">UNDERGROUND LABORATORY / v'+VERSION+
      '</p><h1>NEON <i>BREACH</i></h1><p>Get inside. Shut down Overseer X-01.</p><div class="actions">'+
      button('select','Choose pilot',true)+button('controls','Controls')+'</div></div>';
  } else if(mode==='select') {
    overlay.innerHTML='<div class="panel"><h2>Choose your pilot</h2><div class="crew">'+crew.map((spec,i)=>
      '<button class="card" data-action="pilot-'+i+'" style="--pilot:'+spec.color+'">'+
      '<canvas width="40" height="40" aria-hidden="true"></canvas><strong>'+spec.name+'</strong><small>'+spec.role+
      '</small><small>'+spec.weapon+'</small><small>HP '+spec.hp+' · SPD '+spec.speed+
      '<br>SHOT '+spec.shot+' · BLADE '+spec.blade+'</small></button>').join('')+
      '</div><div class="actions">'+button('title','Back')+'</div></div>';
    overlay.querySelectorAll('canvas').forEach((canvas,i)=>
      suit(canvas.getContext('2d'),{x:9,y:7,w:15,spec:crew[i],face:1,pose:'idle'},i,0));
  } else if(mode==='controls') {
    overlay.innerHTML=page('Keyboard controls','A / D or ← / → to run. Space jumps. Hold J to fire or K to swing. Esc pauses, R retries and M toggles audio. Jump and shoot airborne drones.',
      button('title','Back',true));
  } else if(mode==='paused') {
    overlay.innerHTML=page('Paused','Resume the breach or restart your attempt.',
      button('resume','Resume',true)+button('retry','Retry')+button('select','Change pilot')+button('title','Main menu'));
  } else if(mode==='gameover') {
    overlay.innerHTML=page('Signal lost',game.checkpoint?'Your last checkpoint is available.':'Retry from the laboratory entrance.',
      button('retry',game.checkpoint?'Retry checkpoint':'Retry level',true)+button('select','Change pilot')+button('title','Main menu'));
  } else if(mode==='victory') {
    const sec=Math.floor(game.elapsed);
    overlay.innerHTML=page('Breach complete','Overseer X-01 disabled · '+game.spec.name+' · '+game.score+' points · '+
      Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'),button('new','Play again',true)+button('select','Change pilot')+button('title','Main menu'));
  }
  overlay.querySelector('button')?.focus({preventScroll:true});
}
