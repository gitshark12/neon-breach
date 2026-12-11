import { lead, bass, effects } from '../assets/audio/sequence.js';

export class Sound {
  constructor(getContext=()=>new (globalThis.AudioContext || globalThis.webkitAudioContext)()) {
    this.getContext=getContext;
    this.muted=false;
    this.index=0;
    this.next=0;
  }
  async unlock() {
    try {
      if(!this.ctx) {
        this.ctx=this.getContext();
        this.mix=this.ctx.createGain();
        this.mix.gain.value=this.muted?0:.3;
        this.mix.connect(this.ctx.destination);
      }
      if(this.ctx.state==='suspended') await this.ctx.resume();
    } catch { this.failed=true; }
  }
  toggle() {
    this.muted=!this.muted;
    if(this.mix) this.mix.gain.value=this.muted?0:.3;
    return this.muted;
  }
  tone(note,time,duration,type,volume) {
    const osc=this.ctx.createOscillator(), gain=this.ctx.createGain();
    osc.type=type;
    osc.frequency.value=440*2**((note-69)/12);
    gain.gain.setValueAtTime(volume,time);
    gain.gain.exponentialRampToValueAtTime(.001,time+duration);
    osc.connect(gain);
    gain.connect(this.mix);
    osc.start(time);
    osc.stop(time+duration+.01);
  }
  ready() { return !this.failed && !this.muted && this.ctx?.state==='running'; }
  play(name) {
    if(!this.ready() || !effects[name]) return;
    const gap=name==='victory'?.14:.041;
    effects[name].forEach((n,i)=>this.tone(n,this.ctx.currentTime+i*gap,gap+.05,'square',.12));
  }
  tick() {
    if(!this.ready()) return;
    const now=this.ctx.currentTime;
    if(this.next<now) this.next=now+.025;
    while(this.next<now+.09) {
      const note=lead[this.index%lead.length];
      if(note) this.tone(note,this.next,.13,'square',.034);
      if(this.index%2===0) this.tone(bass[(this.index>>1)%bass.length],this.next,.22,'triangle',.13);
      this.index++;
      this.next+=.17;
    }
  }
}
