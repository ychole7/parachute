// 배경음악·장소 소리·친구 목소리. 모두 코드로 만든다(음원 파일 없음).
const Sound=(()=>{
  let C=null,OUT=null,MUS,LP,DUCK,REV,AMB,VOX,N=null,on=true;
  const hz=m=>440*Math.pow(2,(m-69)/12),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
  const gain=(v,to)=>{const g=C.createGain();g.gain.value=v;if(to)g.connect(to);return g};
  const filt=(type,f,q,to)=>{const b=C.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};

  // ---------- 악기 ----------
  const env=(t,a,v,d,to)=>{const g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(to);return g};
  const osc=(type,f,t,end,to,det=0)=>{const o=C.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(to);o.start(t);o.stop(end);return o};
  const hiss=(t,d,to)=>{const s=C.createBufferSource();s.buffer=N;s.connect(to);s.start(t,Math.random()*.8,d);return s};
  const I={
    flute(t,m,d,v,to){const f=hz(m),e=t+Math.max(.16,d*.96),g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*.52,t+.05);g.gain.setValueAtTime(v*.46,Math.max(t+.06,e-.06));g.gain.linearRampToValueAtTime(.0001,e+.07);g.connect(to);osc('sine',f,t,e+.1,g);const h=C.createGain();h.gain.value=.16;h.connect(g);osc('triangle',f*2,t,e+.1,h,4)},
    gaya(t,m,d,v,to){const f=hz(m),g=env(t,.002,v*.95,.62,to),l=filt('lowpass',f*4,1.5,g);l.frequency.setValueAtTime(Math.min(8000,f*8),t);l.frequency.exponentialRampToValueAtTime(f*1.8,t+.3);for(const [ty,k] of[['triangle',1],['sawtooth',1.002]]){const o=osc(ty,f*k,t,t+.7,l);o.frequency.setValueAtTime(f*k*.965,t);o.frequency.linearRampToValueAtTime(f*k,t+.05);o.frequency.setValueAtTime(f*k,t+.16);o.frequency.linearRampToValueAtTime(f*k*1.012,t+.22);o.frequency.linearRampToValueAtTime(f*k*.992,t+.30);o.frequency.linearRampToValueAtTime(f*k,t+.38)}},
    marimba(t,m,d,v,to){const f=hz(m),g=env(t,.003,v,.42,to);osc('sine',f,t,t+.5,g);const h=env(t,.002,v*.35,.09,to);osc('sine',f*3.93,t,t+.14,h)},
    musicbox(t,m,d,v,to){const f=hz(m+12),g=env(t,.002,v*.62,1.1,to);osc('sine',f,t,t+1.2,g);const h=env(t,.002,v*.20,.4,to);osc('sine',f*2.76,t,t+.5,h)},
    pluck(t,m,d,v,to){const f=hz(m),g=env(t,.003,v,.34,to),l=filt('lowpass',f*5,1,g);l.frequency.setValueAtTime(Math.min(9000,f*7),t);l.frequency.exponentialRampToValueAtTime(f*1.6,t+.22);osc('sawtooth',f,t,t+.4,l,-5);osc('triangle',f,t,t+.4,l,6)},
    mandolin(t,m,d,v,to){const n=d>.34?Math.round(d/.085):1;for(let i=0;i<n;i++)I.pluck(t+i*.085,m,.1,v*(i?.50+.16*Math.sin(i/n*Math.PI):.95),to)},
    accordion(t,m,d,v,to){const f=hz(m),g=C.createGain(),e=t+Math.max(.14,d*.94);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*.42,t+.045);g.gain.setValueAtTime(v*.38,e-.05);g.gain.linearRampToValueAtTime(.0001,e+.05);const l=filt('lowpass',Math.min(4200,f*4.5),.6,g);g.connect(to);osc('sawtooth',f,t,e+.08,l,-9);osc('sawtooth',f,t,e+.08,l,9);osc('square',f/2,t,e+.08,gain(.16,l))},
    bass(t,m,d,v,to){const g=env(t,.006,v,Math.max(.12,d),to);osc('triangle',hz(m),t,t+d+.1,g);osc('sine',hz(m),t,t+d+.1,g)},
    pad(t,ms,d,v,to){const g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.35);g.gain.linearRampToValueAtTime(.0001,t+d*1.12);g.connect(to);const l=filt('lowpass',1500,.4,g);for(const m of ms){osc('triangle',hz(m),t,t+d*1.15,l,-6);osc('triangle',hz(m),t,t+d*1.15,l,7)}},
    lead(t,m,d,v,to){const f=hz(m),g=env(t,.006,v*.55,Math.max(.14,d*1.1),to),l=filt('lowpass',Math.min(7000,f*5),1.2,g);osc('square',f,t,t+d*1.2+.16,gain(.5,l),-4);osc('sawtooth',f,t,t+d*1.2+.16,gain(.5,l),5)},
    kick(t,v,to){const g=env(t,.002,v,.16,to),o=osc('sine',140,t,t+.2,g);o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(46,t+.11)},
    hat(t,v,to,d=.035){const g=env(t,.001,v,d,to);hiss(t,d+.04,filt('highpass',7200,.5,g))},
    clap(t,v,to){const g=env(t,.002,v,.13,to);hiss(t,.18,filt('bandpass',1700,.9,g))},
    shake(t,v,to){const g=env(t,.018,v,.05,to);hiss(t,.1,filt('bandpass',5200,.8,g))}
  };

  // ---------- 곡 (다장조, 직접 지은 선율) ---------- [16분 위치, 음, 길이]
  const TUNE=[
    [[0,76,3],[4,79,3],[8,84,4],[13,83,1],[14,79,2]],[[0,81,4],[6,76,2],[8,72,4],[12,74,2],[14,76,2]],[[0,77,3],[4,81,3],[8,84,3],[12,81,2],[14,77,2]],[[0,79,6],[8,74,2],[10,76,2],[12,74,4]],
    [[0,79,3],[4,76,3],[8,83,4],[12,79,2],[14,76,2]],[[0,81,3],[4,84,3],[8,88,5],[14,86,2]],[[0,84,3],[4,81,2],[6,77,2],[8,81,4],[12,77,2],[14,74,2]],[[0,79,3],[4,83,2],[6,86,2],[8,84,7]]];
  const RIFF=[[[0,81,1],[3,84,1],[6,88,2],[8,86,1],[10,84,1],[12,81,2]],[[0,77,1],[3,81,1],[6,84,2],[8,86,1],[10,84,1],[12,81,3]],[[0,79,1],[3,84,1],[6,88,2],[8,91,2],[12,88,2]],[[0,86,2],[4,83,2],[8,79,2],[10,81,1],[12,83,3]]];
  const AIR=[[[0,84,7],[10,83,2],[12,81,4]],[[0,83,6],[8,79,7]],[[0,77,4],[4,81,4],[8,84,6]],[[0,79,11]],[[0,81,7],[10,79,2],[12,77,4]],[[0,79,6],[8,76,7]],[[0,74,4],[4,77,4],[8,81,6]],[[0,76,11]]];
  const K={C:[48,52,55,59],Am:[45,52,57,60],F:[41,53,57,60],G:[43,50,55,59],Em:[40,52,55,59],Dm:[38,50,53,57],Fm7:[41,52,57,60],Cm7:[36,52,55,59]};
  const MOOD={
    title:{bpm:100,ch:['C','Am','F','G','Em','Am','Dm','G'],mel:TUNE,v:1},
    fall:{bpm:140,ch:['Am','F','C','G'],mel:RIFF,v:1.0,key:0},
    chute:{bpm:88,ch:['Fm7','Em','Dm','Cm7'],mel:AIR,v:.92},
    fever:{bpm:156,ch:['C','Am','F','G','Em','Am','Dm','G'],mel:TUNE,v:1.05},
    land:{bpm:88,ch:['C','Am','F','G','Em','Am','Dm','G'],mel:TUNE,v:.55}
  };
  let mood='',place='sunset',night=false,step=0,next=0,count=0,quietTo=0;
  function play(t,mo,st,sec){ // 16분음표 하나
    const Q=MOOD[mo],bar=(st>>4),s=st&15,ch=K[Q.ch[bar%Q.ch.length]],k=Q.key||0,V=Q.v,inst=night?'musicbox':place==='laketown'?'accordion':place==='andes'?'flute':place==='ice'?'musicbox':place==='village'?'flute':place==='seaside'?'gaya':place==='isle'?'marimba':'mandolin',B=LP,sw=(mo==='title'||mo==='land')&&s%4===2?sec*.16:0;t+=sw;
    for(const [p,m,d] of Q.mel[bar%Q.mel.length])if(p===s){const dur=d*sec;
      if(mo==='fall'){I.lead(t,m+k-12,dur,.115*V,B);if(!night)I.pluck(t,m+k,dur,.07*V,B)}
      else if(mo==='fever'){I.lead(t,m+k,dur,.10*V,B);I.marimba(t,m+k+12,dur,.10*V,B)}
      else if(mo==='chute')I[inst==='accordion'?'musicbox':inst==='mandolin'?'pluck':inst](t,m+(inst==='musicbox'||inst==='accordion'?0:0),dur,.20*V,B);
      else I[inst](t,m,dur,.24*V,B)}
    if(mo==='title'||mo==='land'){
      if(s===0||s===8)I.bass(t,ch[0]+(s?7:0),sec*3,.15*V,B);if(s===4||s===12||s===6&&bar%2)for(const m of ch.slice(1))I.pluck(t,m+12,sec,.042*V,B);
      if(s%4===2)I.shake(t,.045*V,B);if(mo==='title'&&bar%8>3&&s%4===0)I.hat(t,.03,B);if(s===0)I.pad(t,ch.slice(1).map(m=>m+12),sec*16,.008*V,B)
    }else if(mo==='fall'){
      if(s%2===0)I.bass(t,ch[0]+(s%8===6?12:0),sec*1.5,.19*V,B);if(s%4===0)I.kick(t,.34*V,B);if(s===4||s===12)I.clap(t,.13*V,B);I.hat(t,(s%4===2?.075:.03)*V,B,s%4===2?.07:.03);
      if(s%2===1||s%4===0)I.pluck(t,ch[1+(s*3+bar)%3]+24,sec,.032*V,B)
    }else if(mo==='fever'){
      if(s%2===0)I.bass(t,ch[0]+k+(s%4===2?12:0),sec*1.5,.19*V,B);if(s%4===0)I.kick(t,.38*V,B);if(s%8===4)I.clap(t,.17*V,B);I.hat(t,(s%4===2?.10:.04)*V,B,s%4===2?.08:.03);
      I.pluck(t,ch[1+[0,1,2,1][s%4]]+k+24,sec,.045*V,B)
    }else{
      if(s===0){I.bass(t,ch[0],sec*12,.10*V,B);I.pad(t,ch.slice(1).map(m=>m+12),sec*16,.016*V,B)}if(s%4===2||s===8)I[night?'musicbox':'marimba'](t,ch[1+((s>>1)+bar)%3]+(night?0:12),sec,.050*V,B);if(bar%4>1&&s%4===2)I.shake(t,.026*V,B)
    }
  }
  function pump(until){while(next<until){if(mood){const sec=60/MOOD[mood].bpm/4;if(next>=quietTo)play(next,mood,step,sec);next+=sec;step++}else next+=.05}}
  function setMood(m,now){if(m===mood)return;const same=mood==='title'&&m==='land'||mood==='land'&&m==='title';mood=m;if(!same)step=0;next=Math.max(next,now+.02)}

  // ---------- 장소 소리 ----------
  const L={};let birdT=0,gullT=0,crickT=0;
  function babble(){ // 멀리서 들리는 웅성거림: 여러 사람이 알아들을 수 없게 말하는 소리
    const sr=22050,len=sr*5,b=C.createBuffer(1,len,sr),d=b.getChannelData(0);let who=0;
    const one=()=>{const f0=rnd(105,255),sh=rnd(.9,1.18);let ph=0,a1=0,a2=0,b1=0,b2=0,e=0,te=0,F1=500,F2=1400,n=0,left=0,p=f0;const lv=rnd(.5,1);
      for(let i=0;i<len;i++){if(left--<=0){left=sr*rnd(.07,.20);te=Math.random()<.22?0:rnd(.4,1);F1=rnd(300,800)*sh;F2=rnd(900,2200)*sh;p=f0*rnd(.9,1.16);if(Math.random()<.05)left=sr*rnd(.3,.7),te=0}e+=(te-e)*.004;ph+=p/sr;if(ph>1)ph-=1;const x=(1-2*ph)*e+(Math.random()-.5)*.12*e;
        const r=.965,c1=2*r*Math.cos(6.2832*F1/sr),c2=2*r*Math.cos(6.2832*F2/sr),y1=x*.06+c1*a1-r*r*a2;a2=a1;a1=y1;const y2=x*.05+c2*b1-r*r*b2;b2=b1;b1=y2;d[i]+=(y1+y2*.6)*lv*.16}
      if(++who<11&&OUT)setTimeout(one,30);else{const f=2200;for(let i=0;i<f;i++){const k=i/f;d[i]=d[i]*k+d[len-f+i]*(1-k)}let m=0;for(let i=0;i<len;i++)m=Math.max(m,Math.abs(d[i]));for(let i=0;i<len;i++)d[i]*=.8/m;loop(b,'crowd',n=>filt('lowpass',1500,.3,n),(len-f)/sr)}};one()}
  function loop(buf,name,chain,end){const s=C.createBufferSource(),g=gain(0,AMB);s.buffer=buf;s.loop=true;if(end)s.loopEnd=end;s.connect(chain(g));s.start();L[name]=g}
  function makeAmb(){
    const sr=C.sampleRate,len=Math.floor(sr*6),mk=f=>{const b=C.createBuffer(1,len,sr),d=b.getChannelData(0);f(d);const m=4000;for(let i=0;i<m;i++){const k=i/m;d[i]=d[i]*k+d[len-m+i]*(1-k)}return b};
    let l=0;const e=(len-4000)/sr;
    // 강물: 잔잔한 물결, 바다: 밀려왔다 부서지는 파도
    loop(mk(d=>{l=0;for(let i=0;i<len;i++){l=l*.90+(Math.random()*2-1)*.10;const q=i/sr;d[i]=l*1.9*(.62+.20*Math.sin(q*5.2)+.18*Math.sin(q*8.4+1))}}),'water',g=>filt('bandpass',720,.45,g),e);
    loop(mk(d=>{l=0;for(let i=0;i<len;i++){const q=(i/len*2)%1,w=q<.35?q/.35:Math.pow(1-(q-.35)/.65,1.7);l=l*.94+(Math.random()*2-1)*.06;d[i]=(l*2.6+(Math.random()*2-1)*.10*w)*(.16+.84*w)}}),'sea',g=>filt('lowpass',2400,.3,g),e);
    babble();
  }
  function chirps(now,a){
    if(a.birds>.05&&now>birdT){birdT=now+rnd(1.2,4.2);const f=rnd(2600,4200),n=1+Math.floor(rnd(1,5));for(let i=0;i<n;i++){const t=now+.05+i*rnd(.09,.13),g=env(t,.01,.030*a.birds,.07,AMB),o=osc('sine',f,t,t+.1,g);o.frequency.setValueAtTime(f*rnd(.95,1.2),t);o.frequency.exponentialRampToValueAtTime(f*rnd(.8,1.35),t+.07)}}
    if(a.gulls>.05&&now>gullT){gullT=now+rnd(3.5,8);const n=2+Math.floor(rnd(0,3));for(let i=0;i<n;i++){const t=now+.05+i*.30,g=env(t,.04,.045*a.gulls,.22,AMB),l=filt('bandpass',1700,1.1,g),o=osc('sawtooth',900,t,t+.3,l);o.frequency.setValueAtTime(980,t);o.frequency.linearRampToValueAtTime(1420,t+.07);o.frequency.exponentialRampToValueAtTime(820,t+.27)}}
    if(a.cricket>.05&&now>crickT){crickT=now+rnd(.55,1.1);for(let i=0;i<4;i++){const t=now+.05+i*.052,g=env(t,.006,.016*a.cricket,.028,AMB);osc('sine',4350,t,t+.05,g)}}
  }

  // ---------- 목소리: 성대(톱니파)+입 모양(공명 세 개) ----------
  const VW={a:[820,1250,2700],o:[480,850,2600],u:[330,760,2400],i:[300,2350,3050],e:[540,1900,2650],w:[300,650,2300],y:[280,2200,3000]};
  // [길이, 시작 음높이, 끝 음높이, 입모양, 바뀐 입모양, 크기, 다음까지 쉼]  음높이는 기본 음의 배수
  const SAY={
    jump:[[.16,.9,1.25,'u','w',.8,0],[.42,1.35,1.05,'a','a',1,0]],
    whee:[[.50,1.25,1.75,'u','i',.9,0],[.18,1.75,1.3,'i','i',.8,0]],
    hup:[[.10,1.0,1.4,'u','o',.8,0]],
    open:[[.10,1.0,1.1,'u','u',.7,.03],[.20,1.15,.85,'a','a',.9,0]],
    ouch:[[.11,1.5,1.3,'a','a',1,0],[.16,1.3,.95,'y','a',.85,0]],
    win:[[.15,1.1,1.3,'y','a',.95,.02],[.44,1.6,1.28,'o','o',1,0]],
    ok:[[.13,1.0,1.1,'o','o',.8,.04],[.22,1.25,1.1,'e','e',.85,0]],
    fail:[[.17,1.05,.95,'e','e',.8,.03],[.34,.92,.62,'u','u',.8,0]],
    slip:[[.20,1.1,1.5,'u','o',.8,0],[.75,1.55,.75,'a','a',.95,0]],
    splash:[[.14,1.2,1.0,'o','u',.9,.05],[.11,.9,1.15,'u','o',.7,.05],[.18,1.1,.85,'u','u',.7,0]],
    fever:[[.13,1.2,1.4,'y','a',1,.03],[.13,1.4,1.5,'y','a',1,.03],[.42,1.65,1.9,'o','a',1,0]]
  };
  const WHO={bear:{f:235,k:1.02,r:0,v:1,wob:5},bunny:{f:440,k:1.34,r:0,v:.58,wob:8},penguin:{f:330,k:1.16,r:1,v:.95,wob:6}};
  let talkTo=0;
  function voice(who,kind,force){
    if(!C||!OUT)return;const w=WHO[who]||WHO.bear,S=SAY[kind];if(!S)return;let t=C.currentTime+.01;if(t<talkTo&&!force)return;const det=rnd(.96,1.05);
    for(const [d0,p0,p1,va,vb,v,gap] of S){const d=d0*(w.r?.82:1),f=w.f*det,o=C.createOscillator(),g=C.createGain(),e=t+d;o.type='sawtooth';o.frequency.setValueAtTime(f*p0,t);o.frequency.linearRampToValueAtTime(f*p1,e);
      const lf=C.createOscillator(),lg=gain(f*.022);lf.frequency.value=w.wob;lf.connect(lg).connect(o.frequency);lf.start(t);lf.stop(e+.06);
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.30*v*w.v,t+.022);g.gain.setValueAtTime(.28*v*w.v,Math.max(t+.03,e-.05));g.gain.linearRampToValueAtTime(.0001,e+.04);g.connect(VOX);
      let src=o;if(w.r){ // 펭귄은 꽥꽥 떨리는 소리
        const am=gain(.62),m=C.createOscillator(),mg=gain(.38);m.type='square';m.frequency.value=47;m.connect(mg).connect(am.gain);m.start(t);m.stop(e+.06);o.connect(am);src=am}
      const A=VW[va],B=VW[vb];[1,.62,.22].forEach((lv,i)=>{const b=C.createBiquadFilter();b.type='bandpass';b.Q.value=[5,8,9][i];b.frequency.setValueAtTime(A[i]*w.k,t);b.frequency.linearRampToValueAtTime(B[i]*w.k,t+d*.7);const q=gain(lv*2.1,g);src.connect(b).connect(q)});
      src.connect(filt('lowpass',520*w.k,.5,gain(.20,g)));const h=env(t,.01,.035*v,d,VOX);hiss(t,Math.min(.9,d+.05),filt('bandpass',2600*w.k,.7,h));
      o.start(t);o.stop(e+.06);t=e+gap}
    talkTo=t+.12;
  }

  // ---------- 바깥에서 쓰는 것 ----------
  return{
    start(ctx,out,music,dest){C=ctx;OUT=out;on=music;
      N=C.createBuffer(1,C.sampleRate,C.sampleRate);const d=N.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      MUS=gain(music?1:0,dest||C.destination);const comp=C.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;comp.connect(MUS);DUCK=gain(1,comp);LP=filt('lowpass',16000,.3,DUCK);
      const ir=C.createBuffer(2,Math.floor(C.sampleRate*1.3),C.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3.2)}REV=C.createConvolver();REV.buffer=ir;REV.connect(comp);DUCK.connect(gain(.16,REV));
      AMB=gain(1,out);VOX=gain(1.8,out);VOX.connect(gain(.10,REV));next=C.currentTime+.1;makeAmb()},
    get ready(){return !!C},
    music(v){on=v;if(MUS)MUS.gain.setTargetAtTime(v?1:0,C.currentTime,.08)},
    // 매 프레임 지금 장면을 알려 준다
    tick(s){if(!C||C.state!=='running')return;const now=C.currentTime;place=s.place;night=s.night;setMood(s.mood,now);if(next<now)next=now+.05;if(on)pump(now+.24);else next=now+.1;
      LP.frequency.setTargetAtTime(s.paused?520:s.tense?1500:16000,now,s.tense?.10:.22);if(now>this.duckTo)DUCK.gain.setTargetAtTime(s.paused?.45:1,now,.25);
      const a=s.amb;for(const k of['crowd','water','sea'])if(L[k])L[k].gain.setTargetAtTime((a[k]||0)*({crowd:.19,water:.25,sea:.24})[k],now,.35);chirps(now,a)},
    duckTo:0,duck(sec,to=.35){if(!C)return;this.duckTo=C.currentTime+sec;DUCK.gain.setTargetAtTime(to,C.currentTime,.05)},
    voice,
    // 착지 순간의 짧은 마무리 악구
    sting(r){if(!C||!on)return;const t=C.currentTime+.10,B=DUCK,inst=night?'musicbox':place==='isle'?'marimba':'pluck',P=r===3?[[0,72],[.1,76],[.2,79],[.3,84],[.52,83],[.64,84],[.76,88]]:r===2?[[0,72],[.11,76],[.22,79],[.40,84]]:r===1?[[0,76],[.14,79]]:[[0,67],[.17,66],[.34,65],[.56,60]];
      for(const [d,m] of P){I[inst](t+d,m,.2,.20,B);if(r>1)I.marimba(t+d,m+12,.2,.06,B)}const e=t+P[P.length-1][0];if(r>1){I.pad(t+.3,[60,64,67,72],1.6,.026,B);I.bass(e,36+12,.7,.16,B);I.kick(e,.18,B);I.hat(e,.10,B,.4)}else if(!r)I.bass(e,48,.5,.20,B);quietTo=t+(r>1?2.1:1.5);step=0},
    _test:{L,VOX:()=>VOX,pump,setMood,set(p,n){place=p;night=n},I}
  }
})();
