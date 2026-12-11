import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { Script, createContext } from 'node:vm';

const root=new URL('../',import.meta.url);
const standalone=()=>readFileSync(new URL('neon-breach-standalone.html',root),'utf8');

test('Offline bundle boots and handles pilot choice, pause, retry and mute',()=>{
  const keys=new Map(), nodes=new Map();
  const draw=new Proxy({}, {get(_,prop){return prop==='globalAlpha'?1:()=>{};}});
  class Element {
    addEventListener(event,fn){this[event]=fn;}
    setAttribute(name,value){this[name]=value;}
    querySelector(){return null;}
    querySelectorAll(){return [];}
    replaceChildren(){this.innerHTML='';}
    getContext(){return draw;}
  }
  for(const id of ['screen','overlay','mute']) nodes.set('#'+id,new Element());
  let frame;
  const page={
    document:{querySelector:s=>nodes.get(s),addEventListener(){},activeElement:null},
    window:{addEventListener:(event,fn)=>keys.set(event,fn)},
    HTMLElement:Element,
    requestAnimationFrame:fn=>{frame=fn;}
  };
  const script=standalone().split('<script>')[1].split('</script>')[0];
  new Script(script).runInContext(createContext(page));
  const overlay=nodes.get('#overlay'), mute=nodes.get('#mute');
  const click=action=>overlay.click({target:{closest:()=>({dataset:{action}})}});
  assert.match(overlay.innerHTML,/v0\.1\.0/);
  frame(17);
  click('controls');
  assert.match(overlay.innerHTML,/Keyboard controls/);
  click('title');
  click('select');
  for(const name of ['Volt','Ronin','Titan','Ghost','Nova']) assert.ok(overlay.innerHTML.includes(name));
  click('pilot-4');
  assert.equal(overlay.innerHTML,'');
  keys.get('keydown')({code:'ArrowRight',preventDefault(){}});
  frame(34);
  keys.get('keydown')({code:'Escape'});
  assert.match(overlay.innerHTML,/Paused/);
  click('resume');
  keys.get('keydown')({code:'KeyR'});
  frame(51);
  assert.equal(overlay.innerHTML,'');
  keys.get('keydown')({code:'KeyM'});
  assert.equal(mute['aria-pressed'],'true');
});

test('Preview serves the entire browser import graph at a Pages subpath', {timeout:10000}, async t=>{
  const child=spawn(process.execPath,['scripts/serve.mjs'],{
    cwd:root,env:{...process.env,NEON_BREACH_PORT:'0'},stdio:['ignore','pipe','inherit']
  });
  t.after(()=>child.kill());
  const [line]=await Promise.race([
    once(child.stdout,'data'),
    once(child,'exit').then(([code])=>{throw new Error('Preview exited with '+code);})
  ]);
  const base=new URL(line.toString().trim().match(/http:\/\/\S+/)[0]), visited=new Set();
  async function fetchResource(url,mime) {
    assert.ok(url.pathname.startsWith('/neon-breach/'));
    if(visited.has(url.href)) return '';
    visited.add(url.href);
    const response=await fetch(url,{signal:AbortSignal.timeout(3500)});
    assert.equal(response.status,200,url.href);
    assert.ok(response.headers.get('content-type').startsWith(mime),url.href);
    return response.text();
  }
  const html=await fetchResource(base,'text/html');
  const css=html.match(/<link rel="stylesheet" href="([^"]+)"/)[1];
  assert.match(await fetchResource(new URL(css,base),'text/css'),/pixelated/);
  async function follow(url) {
    const js=await fetchResource(url,'text/javascript');
    for(const dep of js.matchAll(/^import \{[^}]+\} from '([^']+)';$/gm)) await follow(new URL(dep[1],url));
  }
  await follow(new URL(html.match(/<script type="module" src="([^"]+)"/)[1],base));
  assert.ok(visited.size>=16);
  for(const path of ['docs/REQUIREMENTS.md','tests/game.test.js','README.md']) {
    const response=await fetch(new URL(path,base),{signal:AbortSignal.timeout(3500)});
    assert.equal(response.status,404,path);
  }
});
