// 3D 곰·낙하산·비행기. World3D 안에서 도시와 같은 빛으로 그린다. 실패하면 그림 곰으로 돌아간다.
World3D.makeHero=({gl,prog,HEAD,NOISE,SUNF})=>{
  // ---------- 벡터·행렬 ----------
  const V=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>V(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),nm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,mv=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),sm=(a,b,v)=>{const k=cl((v-a)/(b-a));return k*k*(3-2*k)};
  const mul=(a,b)=>{const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)r[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return r};
  const B=(x,y,z,o)=>new Float32Array([...x,0,...y,0,...z,0,...o,1]),T=(x,y,z)=>B([1,0,0],[0,1,0],[0,0,1],[x,y,z]),S=(x,y=x,z=x)=>B([x,0,0],[0,y,0],[0,0,z],[0,0,0]);
  const RX=a=>{const c=Math.cos(a),s=Math.sin(a);return B([1,0,0],[0,c,s],[0,-s,c],[0,0,0])},RY=a=>{const c=Math.cos(a),s=Math.sin(a);return B([c,0,-s],[0,1,0],[s,0,c],[0,0,0])},RZ=a=>{const c=Math.cos(a),s=Math.sin(a);return B([c,s,0],[-s,c,0],[0,0,1],[0,0,0])};
  const M=(...m)=>m.reduce(mul),at=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
  // z축이 a→b 를 향하는 좌표계
  const along=(a,b,fwd)=>{const z=nm(sub(b,a)),x=nm(crs(fwd,z)),y=crs(z,x);return B(x,y,z,a)};
  const ik=(a,t,l1,l2,hint)=>{const d=sub(t,a),L=cl(len(d),.08,(l1+l2)*.998),u=nm(d),c=cl((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),h=nm(V(hint,u,-dot(hint,u)));return[V(V(a,u,l1*c),h,l1*Math.sqrt(1-c*c)),V(a,u,L)]};

  // ---------- 재질 ----------
  // 0 털 1 주황 천 2 가죽 3 황동 4 유리 5 목도리 6 발바닥 7 낙하산 8 줄 9 크림 천 10 눈·코 11 밝은 털 12 비행기 칠 13 무지개 14 프로펠러
  const VS=HEAD+`layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec3 c;uniform mat4 uVP,uM;uniform float uLen,uSh,uT,uCrump,uFill;uniform vec3 uBlow;out vec3 p,N,O;out vec2 U;flat out float K;out float lv;
void main(){K=c.z;U=c.xy;O=a;lv=uSh>0.?float(gl_InstanceID+1)/uSh:0.;vec3 q=a+n*uLen*lv;
 if(c.z>6.5&&c.z<7.5){float f=uCrump;q+=n*(.05*sin(a.x*5.+uT*7.)*sin(a.y*6.-uT*9.)*uFill);q.z+=f*(.20*sin(a.x*4.1+a.y*3.)+.16*sin(a.x*9.-a.y*5.+uT*1.5))*.6;}
 vec4 w=uM*vec4(q,1.);N=uSh<-.5?vec3(0.,0.,1.):normalize(transpose(inverse(mat3(uM)))*n);w.xyz+=uBlow*lv*lv;p=w.xyz;gl_Position=uVP*w;}`;
  const FS=HEAD+`in vec3 p,N,O;in vec2 U;flat in float K;in float lv;out vec4 o;uniform vec3 uTint,uCam,uFog,uA,uB,uPl,uPt,uF1,uF2,uF3,uSu,uSc;uniform float uNight,uT,uDz,uShade,uGl;${NOISE}${SUNF}
float h3(vec3 v){v=fract(v*.1031);v+=dot(v,v.zyx+31.32);return fract((v.x+v.y)*v.z);}
float n3(vec3 v){vec3 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float star(vec2 q,float r){float a=atan(q.x,q.y),s=6.28318/5.;a=abs(mod(a+s*.5,s)-s*.5);vec2 w=length(q)*vec2(cos(a),sin(a));vec2 e=vec2(r,0.),g=r*.45*vec2(cos(s*.5),sin(s*.5));vec2 d=g-e;return (w.x-e.x)*d.y-(w.y-e.y)*d.x;}
vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}
vec3 canopy(){float i=floor(U.x),x=fract(U.x)-.5,y=U.y;bool ev=mod(i,2.)>.5;vec3 c=ev?uA:uB;float w=fwidth(U.x)+.004;vec2 g=vec2(U.x*1.5,y*3.);
 if(uDz>.5&&uDz<1.5&&ev){vec2 q=vec2(x*1.5+.15*sin(i*3.),fract(y*1.5+i*.37)-.5);float d=min(min(length(q*vec2(1.,1.3))-.14,length((q-vec2(.15,.04))*vec2(1.,1.3))-.10),length((q+vec2(.15,-.04))*vec2(1.,1.3))-.10);c=mix(vec3(1.),c,smoothstep(-.02,.02,d));}
 if(uDz>1.5&&uDz<2.5&&!ev){vec2 q=fract(vec2(U.x*3.+.5*floor(mod(y*5.,2.)),y*5.))-.5;c=mix(vec3(.98,.50,.68),c,smoothstep(.17,.23,length(q)));}
 if(uDz>2.5&&uDz<3.5){if(ev){vec2 q=fract(vec2(U.x*3.+.5*floor(mod(y*4.,2.)),y*4.))-.5;c=mix(vec3(.24,.10,.10),c,smoothstep(.10,.15,length(q*vec2(1.5,.8))));}else c*=.72+.28*smoothstep(-.1,.1,sin(U.x*19.+2.2*abs(fract(y*5.)-.5)*3.));}
 if(uDz>3.5&&uDz<4.5||uDz>5.5&&ev){vec2 j=floor(g),q=fract(g)-.5;float h=h2(j+3.);q-=(vec2(h,fract(h*7.))-.5)*.35;if(h>.35)c=mix(uDz>5.?vec3(1.):vec3(1.,.87,.42),c,smoothstep(-.004,.004,star(q,.20)));}
 if(uDz>6.5&&uDz<7.5){vec2 j=floor(g),q=fract(g)-.5;float h=h2(j+9.);q-=(vec2(h,fract(h*7.))-.5)*.3;float a=atan(q.y,q.x)+h*6.;float r=.17*(.62+.38*abs(sin(a*2.5)));if(h>.22){c=mix(ev?vec3(1.,.97,.98):vec3(1.,.66,.77),c,smoothstep(-.012,.012,length(q)-r));c=mix(vec3(.97,.42,.56),c,smoothstep(.03,.045,length(q)));}}
 if(uDz>7.5&&uDz<8.5){float y2=y*5.+.16*sin(U.x*9.42);float e=fract(y2);if(ev)c=mix(c,vec3(.96,1.,1.),smoothstep(.62,.66,e)*(1.-smoothstep(.90,.94,e)));else c=mix(c,vec3(.55,.86,.90),smoothstep(.74,.78,e)*(1.-smoothstep(.9,.94,e)));}
 if(uDz>4.5&&uDz<5.5&&ev)c=mix(vec3(1.),hue((U.x)/8.6+.0),.80);
 float seam=1.-smoothstep(.0,.035+w,.5-abs(x));c*=1.-.30*seam;float st=abs(abs(x)-.445);c=mix(c,mix(c,vec3(1.),.45),(1.-smoothstep(.006,.014+w,st))*step(.45,fract(y*26.)));c*=.95+.07*n3(vec3(U*vec2(5.,11.),2.))+.03*sin(y*60.+x*9.)*(1.-w*9.>0.?1.:0.);return c;}
void main(){vec3 n=normalize(N),v=normalize(uCam-p),l=vec3(-.52,-.40,.755);if((K>4.5&&K<5.5||K>7.5&&K<8.5)&&dot(n,v)<0.)n=-n;float nv=max(0.,dot(n,v)),f0=0.,gs=20.;vec3 c=vec3(.8),amb=vec3(0.);float wrap=.15,sp=0.,tr=0.;
 if(K<.5||K>10.5&&K<11.5){float a=n3(O*44.),b=n3(O*7.),fine=n3(O*83.);float h=a*.55+fine*.45;if(lv>0.&&h<mix(.16,.72,lv)-(uF1.r>.7||K>.5?.75:0.))discard;c=K<.5?mix(uF1,uF2,.25+.9*(b-.2)):uF3;float lt=smoothstep(.45,.75,c.g);c*=mix(mix(.74,.93,lt),mix(1.10,1.03,lt),lv*.78+.22*a);wrap=.42;amb=c*pow(1.-nv,2.5)*.45*lv;}
 else if(K<1.5){float w=n3(O*vec3(5.,5.,13.)),q=n3(O*vec3(9.,9.,4.)+7.);n=normalize(n+(vec3(w,q,n3(O*8.+3.))-.5)*.42);c=uSu*(.86+.24*w)*(.97+.05*sin(O.x*240.)*sin(O.z*240.));wrap=.22;amb=c*pow(1.-nv,3.)*.25;}
 else if(K<2.5){float w=n3(O*16.);c=vec3(.42,.215,.125)*(.80+.45*w);sp=.22;gs=18.;n=normalize(n+(vec3(w,n3(O*19.+4.),n3(O*17.+9.))-.5)*.20);}
 else if(K<3.5){c=vec3(.72,.50,.20);sp=.9;gs=30.;f0=.45;}
 else if(K<4.5){c=vec3(.07,.16,.24);sp=1.2;gs=90.;f0=.35;}
 else if(K<5.5){float r=.5+.5*sin(U.x*150.);c=(uSc.r>1.5?mix(vec3(1.),hue(U.y*.85),.78):uSc)*(.84+.16*r)*(.94+.12*n3(vec3(U*30.,1.)));wrap=.35;tr=.3;}
 else if(K<6.5){vec2 q=U;float d=length((q-vec2(0.,-.045))*vec2(.85,1.05))-.088;for(int i=0;i<4;i++){float a=(float(i)-1.5)*.52;d=min(d,length((q-vec2(sin(a)*.165,-.03+cos(a)*.165))*vec2(1.15,.85))-.036);}float e=fwidth(d)+.003;c=mix(vec3(.40,.19,.09),vec3(.86,.58,.33),smoothstep(-e,e,d))*(.92+.16*n3(O*30.));}
 else if(K<7.5){c=canopy();wrap=.18;tr=.55;if(U.y>1.)c*=.80;}
 else if(K<8.5)c=vec3(.93,.84,.70);
 else if(K<9.5)c=vec3(.97,.87,.72)*(.9+.14*n3(O*14.));
 else if(K<10.5){c=vec3(.055,.035,.03);sp=1.3;gs=60.;f0=.06;}
 else if(K<12.5){c=U.y>.5?uPt:uPl;if(U.y>1.5)c=vec3(.34,.20,.13);sp=.5;gs=40.;f0=.05;}
 else if(K>19.5){float i=floor(K+.5)-20.;c=i<.5?vec3(.93,.74,.40):i<1.5?vec3(.90,.17,.16):i<2.5?vec3(1.,.77,.20):i<3.5?vec3(1.,.98,.94):i<4.5?vec3(1.,.60,.72):i<5.5?vec3(.36,.66,.28):vec3(.20,.56,.92);float w=n3(O*26.);if(i<.5)c*=.80+.16*w+.14*sin(length(O.xy)*130.)*sin(atan(O.y,O.x)*46.);else if(i>1.5&&i<2.5){c*=1.06;sp=.8;gs=22.;f0=.08;amb=c*.16;}else c*=.90+.18*w;wrap=.3;}
 else if(K>14.5){c=K<15.5?vec3(1.,.55,.56):vec3(1.,.55,.10);c*=.92+.14*n3(O*12.);wrap=.35;sp=.25;gs=24.;}
 else if(K>13.&&K<13.95&&K>13.8){c=vec3(1.,.55,.45);wrap=.4;}
 else if(K<13.5){float i=U.x*6.;vec3 R=i<1.?vec3(1.,.30,.36):i<2.?vec3(1.,.55,.18):i<3.?vec3(1.,.84,.20):i<4.?vec3(.33,.82,.44):i<5.?vec3(.26,.68,1.):vec3(.62,.42,.95);float e=min(fract(i),1.-fract(i));R*=.92+.12*smoothstep(0.,.25,e);o=vec4(R*mix(vec3(1.),uTint,.25),U.y);return;}
 else{o=vec4(vec3(.30,.22,.18),.30*U.y);return;}
 float d=dot(n,l),s=mix(1.,sun(p),.55)*uShade,df=max(0.,(d+wrap)/(1.+wrap));if(tr>0.)df=max(df*(d>0.?1.:.0),0.)+tr*max(0.,-d+.25)*.75;
 vec3 sk=mix(vec3(.42,.38,.34),vec3(.56,.64,.80),n.z*.5+.5);vec3 q=c*(sk*.92+vec3(1.02,.92,.76)*df*s)+amb*(.5+.5*s);
 vec3 h=normalize(l+v);q+=vec3(1.,.95,.85)*pow(max(0.,dot(n,h)),gs)*sp*s;if(f0>0.){vec3 r=reflect(-v,n);vec3 e=mix(vec3(.45,.36,.28),uFog*mix(vec3(1.),vec3(.45,.72,1.1),clamp(r.z,0.,1.)),smoothstep(-.1,.15,r.z));q=mix(q,e,clamp(f0+(1.-f0)*pow(1.-nv,4.),0.,1.)*.85);}
 q+=c*pow(1.-nv,3.)*uFog*.22;q*=mix(vec3(1.),uTint,mix(.75,.42,uNight));q=mix(q,vec3(1.,.95,.7),uGl);o=vec4(q,1.);}`;
  const FSS=HEAD+`out vec4 o;in float lv;uniform float uAl;void main(){o=vec4(.07,.05,.10,uAl);}`;
  const P=prog(VS,FS),PS=prog(VS,FSS);

  // ---------- 모형 ----------
  function geo(f){
    const v=[];const put=(p,n,u,w,m)=>v.push(...p,...n,u,w,m);
    // 곡면: fn(u,v)->점. 법선은 차분으로 구하고 중심 반대쪽을 향하게 한다.
    const surf=(fn,nu,nv,m,o={})=>{const g=[],e=1e-3;for(let j=0;j<=nv;j++){g.push([]);for(let i=0;i<=nu;i++){const a=i/nu,b=j/nv,p=fn(a,b),b2=cl(b,.004,.996),p1=fn(a+e,b2),p0=fn(a-e,b2),q1=fn(a,Math.min(1,b2+e)),q0=fn(a,Math.max(0,b2-e));let n=nm(crs(sub(p1,p0),sub(q1,q0)));if(o.flip)n=n.map(x=>-x);const uv=o.uv?o.uv(a,b,p):[a,b];g[j].push([p,n,uv[0],uv[1]])}}
      if(!o.flip&&o.c){const q=g[nv>>1][0];if(dot(sub(q[0],o.c),q[1])<0)for(const r of g)for(const k of r)k[1]=k[1].map(x=>-x)}
      const mt=typeof m==='function'?m:()=>m,pt=(k,mm)=>put(k[0],k[1],k[2],k[3],mm);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const A=g[j][i],C=g[j][i+1],D=g[j+1][i+1],E=g[j+1][i],mm=mt((i+.5)/nu,(j+.5)/nv);[[A,C,D],[A,D,E]].forEach(t=>t.forEach(k=>pt(k,mm)))}};
    const TAU=Math.PI*2;
    const G={surf,
      ell:(c,r,m,nu=20,nv=12,o={})=>surf((a,b)=>{const th=b*Math.PI,ph=a*TAU,q=[Math.sin(th)*Math.cos(ph)*r[0],Math.sin(th)*Math.sin(ph)*r[1],Math.cos(th)*r[2]];return V(c,o.rot?at(o.rot,q):q)},nu,nv,m,{c,uv:o.uv}),
      // 단면 반지름 목록 [[z,r]...] 을 부드럽게 이은 회전체
      lathe:(pr,m,nu=18,nv=18,sx=1,sy=1,o={})=>{const rad=z=>{let i=0;while(i<pr.length-2&&z>pr[i+1][0])i++;const k=cl((z-pr[i][0])/(pr[i+1][0]-pr[i][0]));return mix(pr[i][1],pr[i+1][1],o.hard?k:k*k*(3-2*k))},z0=pr[0][0],z1=pr[pr.length-1][0];surf((a,b)=>{const z=mix(z0,z1,b),r=rad(z)*(1+(o.fold||0)*Math.sin(z*(o.ff||40))),q=[Math.cos(a*TAU)*r*sx,Math.sin(a*TAU)*r*sy,z];return o.rot?at(o.rot,q):q},nu,nv,m,{c:o.rot?at(o.rot,[0,0,(z0+z1)/2]):[0,0,(z0+z1)/2],uv:o.uv})},
      torus:(R,r,m,rot=T(0,0,0),nu=22,nv=8,sy=1,h=1)=>surf((a,b)=>{const u=a*TAU,w=b*TAU,k=R+r*Math.cos(w);return at(rot,[Math.cos(u)*k,Math.sin(u)*k*sy,Math.sin(w)*r*h])},nu,nv,m,{}),
      // 모서리가 둥근 상자
      box:(c,r,m,e=.35,n=16,o={})=>{const pw=(x,k)=>Math.sign(x)*Math.pow(Math.abs(x),k);surf((a,b)=>{const th=b*Math.PI,ph=a*TAU,s=pw(Math.sin(th),e);const q=[s*pw(Math.cos(ph),e)*r[0],s*pw(Math.sin(ph),e)*r[1],pw(Math.cos(th),e)*r[2]];return V(c,o.rot?at(o.rot,q):q)},n*2,n,m,{c,uv:o.uv})}};
    f(G);const fl=new Float32Array(v),vb=gl.createBuffer(),va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,fl,gl.STATIC_DRAW);attr();gl.bindVertexArray(null);return{va,n:fl.length/9}}
  function attr(){[[0,0],[1,12],[2,24]].forEach(([l,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,o)})}
  const TP=[[-.34,.02],[-.29,.24],[-.12,.45],[.10,.50],[.34,.47],[.58,.42],[.78,.30],[.88,.02]];
  const X={
    body:geo(G=>{G.lathe(TP,1,28,26,1,.86);G.torus(.475,.045,2,T(0,0,.10),30,8,.88,1.5);G.torus(.30,.05,9,T(0,0,.76),22,8,.9,1.1);
      for(const s of[-1,1]){G.surf((a,b)=>{const z=mix(.86,.10,a),x=s*(.25+.07*a)+(b-.5)*.11,rr=.47*Math.sqrt(Math.max(.02,1-Math.pow((z-.16)/.74,2))),y=-.86*Math.sqrt(Math.max(.002,rr*rr-x*x*.8))-.035;return[x,y,z]},12,2,2,{c:[0,0,.4]});G.box([s*.33,-.37,.11],[.07,.03,.08],3,.3,6);G.box([s*.33,-.392,.11],[.04,.03,.05],2,.3,6)}}),
    pack:geo(G=>{G.box([0,-.46,.34],[.29,.15,.27],2,.42,14);G.box([0,-.50,.45],[.305,.145,.17],2,.40,14);G.torus(.09,.022,2,M(T(0,-.44,.63),RX(Math.PI/2)),14,6);
      for(const s of[-1,1]){G.box([s*.14,-.625,.25],[.035,.02,.12],2,.3,6);G.box([s*.14,-.64,.22],[.055,.018,.055],3,.3,6);G.box([s*.14,-.65,.22],[.03,.018,.03],2,.3,6)}
      G.ell([0,-.64,.45],[.095,.02,.082],9,16,8);for(const s of[-1,1])G.ell([s*.07,-.635,.515],[.036,.02,.036],9,12,6)}),
    tail:geo(G=>G.ell([0,-.50,-.10],[.13,.12,.13],0,14,10)),
    head:geo(G=>{G.ell([0,0,0],[.60,.55,.535],0,34,22);for(const s of[-1,1])G.ell([s*.49,-.02,.42],[.235,.13,.235],0,20,14,{rot:RY(s*.25)})}),
    muzz:geo(G=>{G.ell([0,.50,-.14],[.255,.20,.185],11,20,12);for(const s of[-1,1])G.ell([s*.49,.08,.42],[.145,.05,.145],11,12,8)}),
    face:geo(G=>{for(const s of[-1,1]){G.ell([s*.225,.555,.075],[.078,.055,.098],10,14,10);G.ell([s*.225-.022,.608,.115],[.024,.012,.026],9,8,6);G.ell([s*.39,.475,-.10],[.085,.05,.055],13.9,10,6)}G.ell([0,.715,-.065],[.098,.055,.066],10,14,8);G.torus(.055,.012,10,M(T(0,.700,-.20),RX(Math.PI/2)),14,5,.6)}),
    cap:geo(G=>{G.surf((a,b)=>{const u=a*Math.PI*2,h=(b-.5)*.11,k=1.045+.012*Math.cos((b-.5)*3);return at(RX(.30),[Math.cos(u)*.585*k*Math.sqrt(1-.12),Math.sin(u)*.56*k,.24+h])},40,4,2,{c:[0,0,0]});
      const g=M(T(0,.34,.50),RX(-.80));for(const s of[-1,1]){const r=M(g,T(s*.205,0,0),RY(s*.20));G.torus(.155,.052,3,r,24,10,1,1.3);G.torus(.175,.045,2,M(r,T(0,0,-.05)),24,8,1,1.3);G.ell(at(r,[0,0,.0]),[.145,.145,.055],4,18,8,{rot:M(RX(-.80),RY(s*.20))})}G.box(at(g,[0,0,.02]),[.06,.03,.03],3,.4,6);G.box([0,-.60,.02],[.085,.03,.075],3,.3,8,{rot:RX(-.1)});G.box([0,-.62,.02],[.05,.03,.042],2,.3,8)}),
    hatstraw:geo(G=>{G.lathe([[-.02,.50],[.05,.47],[.22,.42],[.33,.34],[.37,.02]],20,30,18,1,.95);G.lathe([[.0,.505],[.10,.475]],21,30,3,1,.95);G.surf((a,b)=>{const u=a*Math.PI*2,r=mix(.44,1.0,b);return[Math.cos(u)*r,Math.sin(u)*r*.96,.0-.10*b*b+.025*Math.sin(u*3)*b]},40,8,20,{c:[0,0,-3]})}),
    hatparty:geo(G=>{G.lathe([[0,.33],[.22,.235],[.44,.14],[.66,.05],[.70,.02]],(u,v)=>Math.floor(v*5)%2?23:26,26,20,1,1,{hard:1});G.ell([0,0,.72],[.11,.11,.11],22,14,10);G.torus(.33,.035,24,T(0,0,.01),26,6)}),
    hatcrown:geo(G=>{G.surf((a,b)=>{const u=a*Math.PI*2,z=b*(.20+.17*Math.abs(Math.cos(u*2.5)));return[Math.cos(u)*(.345+.05*b),Math.sin(u)*(.335+.05*b),z]},80,5,22,{c:[0,0,0]});G.torus(.35,.035,22,T(0,0,.02),34,8);for(let i=0;i<5;i++){const a=i*Math.PI*.4,c=Math.cos(a),q=Math.sin(a);G.ell([c*.40,q*.39,.40],[.045,.045,.045],22,10,8);G.ell([c*.385,q*.375,.10],[.045,.045,.05],i%2?26:21,10,8)}}),
    hatberet:geo(G=>{G.ell([.10,-.02,.10],[.53,.50,.155],21,28,14,{rot:RY(.16)});G.torus(.37,.05,21,T(0,0,.0),28,8);G.lathe([[.22,.03],[.33,.025],[.34,.01]],21,8,4,1,1,{rot:T(.08,0,0)})}),
    hatflower:geo(G=>{G.torus(.47,.045,25,M(T(0,0,-.07),RX(.10)),34,8);for(let i=0;i<12;i++){const a=i/12*Math.PI*2+.2,c=Math.cos(a),q=Math.sin(a),z=-.07+q*.047+.045,m=[24,23,22][i%3],r=i%3===0?.105:.085;for(let k=0;k<5;k++){const b=k*Math.PI*.4;G.ell([c*.50+Math.cos(b)*r*.72*-q,q*.49+Math.cos(b)*r*.72*c,z+Math.sin(b)*r*.72],[r*.55,r*.55,r*.55],m,7,5)}G.ell([c*.545,q*.535,z],[.035,.035,.035],i%3===2?23:22,7,5)}}),
    arm1:geo(G=>G.lathe([[-.15,.02],[-.08,.16],[.10,.205],[.30,.195],[.46,.17],[.52,.02]],1,18,18,1,1,{fold:.018,ff:42})),
    arm2:geo(G=>{G.lathe([[-.10,.02],[-.05,.15],[.10,.185],[.27,.175],[.32,.16],[.33,.02]],(u,v)=>{const z=-.10+.43*v;return z>.10&&z<.17?9:1},18,20,1,1,{fold:.015,ff:46});G.torus(.145,.035,1,T(0,0,.29),18,6)}),
    paw:geo(G=>{G.ell([0,0,.0],[.165,.15,.185],0,20,12)}),
    leg1:geo(G=>{G.lathe([[-.18,.02],[-.10,.20],[.06,.275],[.26,.25],[.42,.215],[.48,.02]],1,20,20,1,1,{fold:.02,ff:40});G.torus(.262,.032,2,M(T(0,0,.04),RY(.12)),22,6,1,1.7)}),
    leg2:geo(G=>{G.lathe([[-.10,.02],[-.05,.18],[.06,.205],[.14,.19],[.15,.02]],1,18,12,1,1,{fold:.02,ff:44});G.lathe([[.08,.185],[.12,.20],[.16,.19],[.30,.18],[.42,.02]],2,18,14,1,1,{fold:.02,ff:90})}),
    foot:geo(G=>{G.box([0,.08,.04],[.185,.27,.135],2,.62,14);G.box([0,.08,-.085],[.205,.295,.05],(u,v)=>v>.5?6:2,.60,16,{uv:(a,b,p)=>[p[0],p[1]-.08]})}),
    plane:geo(G=>{const R=M(RY(Math.PI/2)),pr=[[-2.9,.03],[-2.5,.20],[-1.5,.48],[-.3,.74],[.8,.80],[1.5,.72]];G.lathe(pr,12,26,30,1.05,.92,{rot:R,uv:(a,b)=>[a,Math.sin(a*Math.PI*2)>-.30&&Math.sin(a*Math.PI*2)<.30&&0?1:b>.42&&b<.50?1:0]});
      G.lathe([[1.45,.70],[1.6,.80],[1.85,.80],[2.0,.62],[2.02,.02]],12,26,14,1,.94,{rot:R,uv:()=>[0,1]});G.lathe([[2.0,.20],[2.18,.17],[2.34,.02]],3,14,8,1,1,{rot:R});
      for(const s of[-1,1]){G.surf((a,b)=>{const u=a*Math.PI*2,y=s*mix(.35,3.15,b),k=b>.86?Math.sqrt(Math.max(.01,1-Math.pow((b-.86)/.14,2))):1;return[.55+Math.cos(u)*.62*k*(1-.12*b),y,-.22+.13*b+Math.sin(u)*.10*k+.06*Math.cos(u)*.3]},20,30,12,{c:[.55,s*1.7,-.15],uv:(a,b)=>[a,b>.62&&b<.84?1:0]});
        G.surf((a,b)=>{const u=a*Math.PI*2,y=s*mix(.08,1.15,b),k=b>.8?Math.sqrt(Math.max(.01,1-Math.pow((b-.8)/.2,2))):1;return[-2.35+Math.cos(u)*.34*k,y,.08+Math.sin(u)*.06*k]},16,12,12,{c:[-2.35,s*.6,.08],uv:(a,b)=>[a,b>.6?1:0]});
        G.lathe([[-.9,.045],[-.25,.05]],12,8,3,1,1,{rot:M(T(.95,s*.70,0),RX(s*.12)),uv:()=>[0,2]});G.torus(.17,.09,10,M(T(.95,s*.82,-.95),RX(Math.PI/2)),18,8);G.ell([.95,s*.82,-.95],[.13,.07,.13],12,12,8,{uv:()=>[0,1]})}
      G.surf((a,b)=>{const u=a*Math.PI*2,k=b>.7?Math.sqrt(Math.max(.01,1-Math.pow((b-.7)/.3,2))):1;return[-2.45-.18*b+Math.cos(u)*.42*k,Math.sin(u)*.055*k,mix(.05,1.15,b)]},16,12,12,{c:[-2.5,0,.6],uv:(a,b)=>[a,b>.45&&b<.68?1:0]});
      G.torus(.46,.075,2,M(T(-.15,0,.66),S(1.25,1,1)),26,8);G.ell([-.15,0,.60],[.55,.44,.10],10,18,8);G.surf((a,b)=>{const u=(a-.5)*2.5;return[.42+Math.cos(u)*.16-b*.16,Math.sin(u)*.44,.66+b*.40]},14,5,4,{c:[-.2,0,.8]});G.surf((a,b)=>{const u=(a-.5)*2.5,w=b*Math.PI*2;return[.26+Math.cos(u)*.16+Math.cos(w)*.03,Math.sin(u)*.45,1.06+Math.sin(w)*.03]},14,6,3,{})}),
    prop:geo(G=>{for(const s of[-1,1])G.ell([0,0,s*.55],[.04,.11,.52],2,10,10);G.surf((a,b)=>[.02,Math.cos(a*Math.PI*2)*1.1*b,Math.sin(a*Math.PI*2)*1.1*b],24,3,14,{uv:(a,b)=>[a,b]})})
  };
  // 토끼: 작은 얼굴, 두 마디로 펄럭이는 긴 귀
  X.headR=geo(G=>G.ell([0,0,0],[.575,.545,.53],0,34,22));
  X.muzzR=geo(G=>{for(const s of[-1,1])G.ell([s*.10,.50,-.155],[.15,.15,.125],11,16,10);G.ell([0,.46,-.25],[.13,.12,.09],11,12,8)});
  X.faceR=geo(G=>{for(const s of[-1,1]){G.ell([s*.235,.535,.06],[.084,.055,.115],10,16,12);G.ell([s*.235-.024,.588,.108],[.027,.012,.032],9,8,6);G.ell([s*.235+.022,.588,.02],[.013,.008,.015],9,6,5);G.ell([s*.40,.46,-.12],[.09,.05,.055],13.9,10,6)}G.ell([0,.655,-.085],[.066,.040,.046],15,12,8);for(const s of[-1,1])G.box([s*.030,.605,-.285],[.028,.022,.058],9,.4,6)});
  X.ear1=geo(G=>{G.ell([0,0,.24],[.155,.085,.36],0,16,14);G.ell([0,.062,.25],[.085,.040,.28],15,12,10)});
  X.ear2=geo(G=>{G.ell([0,0,.22],[.145,.075,.33],0,16,14);G.ell([0,.055,.20],[.078,.035,.25],15,12,10)});
  X.tailR=geo(G=>G.ell([0,-.52,-.08],[.17,.15,.17],11,16,12));
  // 펭귄: 통통한 몸, 날개 팔, 물갈퀴
  const TQ=[[-.68,.02],[-.62,.34],[-.38,.57],[-.04,.635],[.28,.60],[.56,.49],[.78,.34],[.90,.02]];
  X.bodyP=geo(G=>{G.lathe(TQ,1,30,28,1,.88);G.torus(.615,.045,2,T(0,0,.02),32,8,.90,1.5);G.torus(.33,.05,9,T(0,0,.77),22,8,.9,1.1);
    for(const s of[-1,1]){G.surf((a,b)=>{const z=mix(.84,.04,a),x=s*(.26+.10*a)+(b-.5)*.11,rr=.625*Math.sqrt(Math.max(.02,1-Math.pow(z/.94,2))),y=-.88*Math.sqrt(Math.max(.002,rr*rr-x*x*.9))-.035;return[x,y,z]},12,2,2,{c:[0,0,.4]});G.box([s*.37,-.485,.03],[.07,.03,.08],3,.3,6);G.box([s*.37,-.507,.03],[.04,.03,.05],2,.3,6)}});
  X.tailP=geo(G=>G.ell([0,-.60,-.46],[.13,.19,.06],0,14,10,{rot:RX(.55)}));
  X.headP=geo(G=>{G.ell([0,0,0],[.60,.55,.54],0,34,22)});
  X.muzzP=geo(G=>{for(const s of[-1,1])G.ell([s*.185,.315,.02],[.275,.285,.30],11,20,14);G.ell([0,.30,-.20],[.34,.29,.24],11,18,12)});
  X.faceP=geo(G=>{for(const s of[-1,1]){G.ell([s*.225,.590,.075],[.070,.045,.092],10,16,12);G.ell([s*.225-.02,.632,.115],[.023,.011,.027],9,8,6);G.ell([s*.37,.515,-.115],[.085,.05,.052],13.9,10,6)}G.ell([0,.655,-.045],[.125,.20,.060],16,16,10);G.ell([0,.625,-.095],[.095,.15,.040],16,14,8)});
  X.wing=geo(G=>G.ell([0,0,.24],[.185,.070,.42],0,18,16));
  X.legP=geo(G=>G.lathe([[-.10,.10],[.40,.085]],16,10,3));
  X.footP=geo(G=>{G.ell([0,.10,-.06],[.215,.30,.070],16,18,10);for(const q of[-1,0,1])G.ell([q*.135,.34-.05*Math.abs(q),-.06],[.080,.13,.062],16,12,8)});
  // 친구마다 쓰는 조각과 색: f 털(어두운·밝은·배), su 옷, sc 목도리
  const WHO={
    bear:{body:'body',head:'head',muzz:'muzz',face:'face',tail:'tail',f:[[.60,.37,.205],[.80,.545,.33],[.98,.84,.66]],su:[.97,.38,.055],sc:[.96,.86,.70]},
    bunny:{body:'body',head:'headR',muzz:'muzzR',face:'faceR',tail:'tailR',ears:1,f:[[.84,.78,.76],[1,.965,.94],[1,.99,.97]],su:[.10,.56,.74],sc:[.98,.42,.44]},
    penguin:{body:'bodyP',head:'headP',muzz:'muzzP',face:'faceP',tail:'tailP',bird:1,f:[[.085,.125,.235],[.19,.265,.43],[.99,.98,.95]],su:[.13,.60,.50],sc:[.96,.25,.22]}
  };
  // 낙하산: 일곱 칸이 부푼 아치형 날개. 배꼽점(0,0,0)은 양손 높이 한가운데
  const SP=1.20,CR=2.42,CZ=1.12,NC=7;
  const rib=(u,c,up)=>{ // u -1..1 가로, c 0..1 앞→뒤, up 위 천이면 1
    const th=u*SP,cell=(u*.5+.5)*NC,x=(cell-Math.floor(Math.min(cell,NC-1e-6)))*2-1,bl=Math.sqrt(Math.max(0,1-x*x)),ch=mix(2.75,1.75,u*u),prof=up?(.40*Math.sqrt(c)*(1-c)*2.1+.05):-.02,thk=(prof+bl*(up?.24:.06)*Math.min(1,Math.sin(Math.min(1,c*1.02)*Math.PI)*1.5+.12))*mix(1,.8,u*u),R=CR+thk;
    return[Math.sin(th)*R,(.40-c)*ch-.05*bl*c*(up?1:.4),(Math.cos(th)*R*.86-CR*.86*Math.cos(SP))+CZ-.78*c*c*(1-.35*u*u)]};
  X.can=geo(G=>{const uv=b=>(u,c)=>[Math.min(6.999,Math.max(0,u*NC)),c+b];
    for(let i=0;i<NC;i++){G.surf((a,b)=>rib((i+cl(a,.0005,.9995))/NC*2-1,b,1),10,16,7,{c:[0,0,-3],uv:(a,b)=>[i+cl(a,.002,.998),b*.999]});G.surf((a,b)=>rib((i+cl(a,.0005,.9995))/NC*2-1,b,0),6,8,7,{c:[0,0,9],uv:(a,b)=>[i+cl(a,.002,.998),1.001+b*.99]});
      G.surf((a,b)=>{const u=(i+cl(a,.0005,.9995))/NC*2-1;return mv(rib(u,0.0,0),rib(u,0.0,1),b)},6,2,7,{c:[0,-3,2],uv:(a,b)=>[i+cl(a,.002,.998),1.5]});
      G.surf((a,b)=>{const u=(i+a)/NC*2-1,w=b*Math.PI*2,q=rib(cl(u,-.9995,.9995),1,1);return[q[0],q[1]+Math.cos(w)*.035,q[2]-.03+Math.sin(w)*.045]},8,6,7,{uv:(a,b)=>[i+cl(a,.002,.998),.97]})}
    for(const s of[-1,1])G.surf((a,b)=>mv(rib(s*.9999,a,0),rib(s*.9999,a,1),b),10,2,7,{c:[0,0,0],uv:(a,b)=>[s>0?6.9:.1,a]})});
  const TIES=[];for(let i=0;i<=NC;i++)for(const c of[.14,.55,.97])TIES.push([rib(cl(i/NC*2-1,-.999,.999),c,0),i<NC/2?0:1]);
  const DES={basic:[0,[.97,.36,.04],[.98,.85,.66]],sky:[1,[.16,.52,.93],[.97,.98,1]],berry:[2,[.94,.36,.60],[1,.93,.95]],melon:[3,[.95,.25,.28],[.27,.66,.30]],night:[4,[.16,.16,.48],[.42,.30,.72]],rainbow:[5,[1,.6,.2],[.99,.98,.93]],gold:[6,[.96,.70,.08],[1,.96,.80]],cherry:[7,[.99,.62,.74],[1,.93,.95]],wave:[8,[.05,.48,.62],[.93,.99,.98]]};
  const PLANE={classic:[[.95,.38,.06],[.97,.87,.70]],sky:[[.16,.50,.90],[.98,.98,1]],mint:[[.22,.70,.56],[1,.96,.84]],rose:[[.96,.46,.60],[1,.95,.94]],royal:[[.72,.08,.12],[1,.80,.26]],night:[[.10,.11,.24],[1,.78,.28]]},SCARF={red:[.92,.16,.15],blue:[.14,.42,.90],green:[.24,.64,.32],pink:[1,.52,.68],rainbow:[2,0,0]};

  // ---------- 매 프레임 바뀌는 띠(줄·목도리·무지개) ----------
  const DY=new Float32Array(9*9000);let dn=0;const dva=gl.createVertexArray(),dvb=gl.createBuffer();gl.bindVertexArray(dva);gl.bindBuffer(gl.ARRAY_BUFFER,dvb);gl.bufferData(gl.ARRAY_BUFFER,DY.byteLength,gl.DYNAMIC_DRAW);attr();gl.bindVertexArray(null);
  const pv=(p,n,u,v,m)=>{if(dn+9>DY.length)return;DY.set(p,dn);DY.set(n,dn+3);DY[dn+6]=u;DY[dn+7]=v;DY[dn+8]=m;dn+=9};
  const strip=(pts,side,w,m,nrm,vv)=>{const L=pts.length-1;for(let i=0;i<L;i++){const q=[];for(const k of[i,i+1])for(const s of[-1,1]){const wd=typeof w==='function'?w(k/L):w,sd=typeof side==='function'?side(k):side;q.push([V(pts[k],sd,s*wd),nrm?nrm(k):nrm||[0,0,1],s*.5+.5,vv?vv(k/L):k/L])}for(const j of[0,1,3,0,3,2])pv(...q[j],m)}};
  const rope=(a,b,w,cam)=>{const s=nm(crs(sub(b,a),sub(a,[cam.x,cam.y,cam.z])));strip([a,b],s,w,8,()=>nm(sub([cam.x,cam.y,cam.z],a)))};

  // ---------- 자세 ----------
  const Z={slide:0,belly:0,hp:0,t:0,hl:[-.6,0,.5],hr:[.6,0,.5],fl:[-.3,0,-.9],fr:[.3,0,-.9],yaw:0,tilt:0,roll:0,unit:0,hx:0,hz:0,sway:0,id:null};
  const SHL=[.37,0,.64],HIP=[.235,-.02,-.13],LA=.42,LF=.44,LT=.40,LS=.42;
  function pose(h,cam){
    const t=h.t,dt=cl(t-Z.t,0,.25),snap=Z.id!==h.id||t<Z.t;Z.t=t;Z.id=h.id;const ez=r=>snap?1:1-Math.exp(-r*dt);
    const who=h.who||'bear',pen=who==='penguin',bun=who==='bunny';Z.slide=0;Z.belly=0;const c=h.chute,bk=h.bank,fall=h.mode==='fall',ch=h.mode==='chute',ld=h.mode==='land',pl=h.mode==='plane',TT=h.T;
    let hl,hr,fl,fr,tilt=0,roll=0,yaw=0,hx=0,hz=0,flat=0,lift=0,k=10,drop=0;const w1=Math.sin(t*9),w2=Math.sin(t*11+1),w3=Math.sin(t*2.1);
    if(pl){hl=[-.62,.30,.55];hr=[.62,.30,.55];fl=[-.25,.45,-.55];fr=[.25,.45,-.55];tilt=.10;hz=Math.sin(t*1.3)*.35;hx=.1}
    else if(fall){const j=sm(.35,0,TT),f=h.flip>0?Math.sin(Math.min(1,h.flip)*Math.PI):0;
      hl=[-1.0+.06*w1,-.05-.10*bk,.80+.05*w2-.25*Math.max(0,-bk)+.3*j];hr=[1.0+.06*w2,-.05+.10*bk,.80+.05*w1-.25*Math.max(0,bk)+.3*j];fl=[-.44-.05*w2,-.42+.04*w1,-.70];fr=[.44+.05*w1,-.42+.04*w2,-.70];
      if(f>0){hl=mv(hl,[-.34,.52,-.02],f);hr=mv(hr,[.34,.52,-.02],f);fl=mv(fl,[-.20,.42,-.42],f);fr=mv(fr,[.20,.42,-.42],f);k=18}
      if(pen&&!f){fl=[-.46-.05*w2,-.40+.05*w1,-1.0];fr=[.46+.05*w1,-.40+.05*w2,-1.0]}
      tilt=h.pitch+mix(.52,.1,j);roll=bk*.55+.03*w3;hx=-.55*(1-f)+.5*f;hz=-bk*.35}
    else if(ch){const o=sm(0,.55,c),pull=h.flare,g=.62*mix(.35,1,o);const dl=Math.max(0,-bk)*.34+pull*.55,dr=Math.max(0,bk)*.34+pull*.55;hl=[-g-.05*pull,-.02,1.36-dl];hr=[g+.05*pull,-.02,1.36-dr];k=mix(20,13,o);
      const kick=(1-o)*.5,near=h.near;fl=[-.27+bk*.10,.10*w3-kick+.30*near+.25*pull,-.93+.10*Math.max(0,-bk)+.16*near];fr=[.27+bk*.10,-.10*w3-kick+.30*near+.25*pull,-.93+.10*Math.max(0,bk)+.16*near];
      tilt=h.pitch*.26*(1-.4*near)+(1-o)*.5-.18*pull;roll=h.swing*1.1+bk*.16+.03*w3;hx=-.12-.10*near+.06*w3;hz=-bk*.45;flat=near}
    else{ // 착지
      const im=sm(0,.10,TT)*sm(.60,.14,TT),win=h.win,q=Math.max(0,TT-.55),hp=win&&TT>.55&&(!pen||TT>2.75)?Math.abs(Math.sin(q*(bun?3.3:2.6)*Math.PI/1.5))*Math.max(.35,1-q*.16)*(bun?1.75:pen?.45:1):0;flat=1;k=16;
      lift=hp*.55;Z.hp=Math.min(1,hp);drop=im*(.30+.25*h.impact);hl=[-.72,.10,.52-.2*im];hr=[.72,.10,.52-.2*im];tilt=.38*im;
      if(win){yaw=Math.PI*sm(.62,1.15,TT)*h.dir;const v=sm(.5,.8,TT),wv=Math.sin(t*10)*.16;hl=mv(hl,[-.92+wv*.6,.12,1.16+.10*hp],v);hr=mv(hr,[.92+wv*.6,.12,1.16+.10*hp],v);hz=Math.sin(t*3)*.12;hx=.05*Math.sin(t*6);
        if(pen){const b=sm(.62,1.0,TT)*sm(2.75,2.35,TT),fl=Math.sin(t*16)*.22*b;Z.belly=b;Z.slide=.95*(1-Math.pow(1-cl((TT-.72)/1.3),3));yaw=Math.PI*sm(.18,.62,TT)*h.dir;tilt=mix(tilt,1.50,b);hx=mix(hx,-1.62,b);hl=mv(hl,[-1.0,-.18,.42+fl],b);hr=mv(hr,[1.0,-.18,.42+fl],b);if(b<.05&&TT>2.7){hl=[-.98,.05,.86+.24*Math.sin(t*15)];hr=[.98,.05,.86+.24*Math.sin(t*15)]}}}
      else{const sit=h.safe?sm(.5,.85,TT):sm(1.15,1.4,TT);yaw=Math.PI*(h.safe?sm(.5,.95,TT):1)*h.dir;drop=Math.max(drop,sit*(pen?.34:.72));hl=mv(hl,[-.52,.15,-.02],sit);hr=mv(hr,h.safe?[.52,.15,-.02]:[.34,.34,1.16],sit);hz=Math.sin(t*2.4)*.25*sit;hx=.12*sit;roll=Math.sin(t*2.4)*.05*sit;tilt*=1-sit;tilt-=.10*sit;Z.sit=sit}
      const s=win?0:Z.sit||0,up=lift,sf=pen?[.30,.66,-.52]:[.34,.72,-.14];fl=mv([-.27,.02,-1.0+drop+(up?0:0)],[-sf[0],sf[1],sf[2]],s);fr=mv([.27,.02,-1.0+drop],sf,s);if(Z.belly>0){fl=mv(fl,[-.30,-.30,-.86],Z.belly);fr=mv(fr,[.30,-.30,-.86],Z.belly)}if(up>0){fl=[-.34,-.10*hp,-.95];fr=[.34,-.22*hp,-.90]}}
    for(const[n,v]of[['hl',hl],['hr',hr],['fl',fl],['fr',fr]])Z[n]=mv(Z[n],v,ez(ld?24:k));
    Z.tilt=mix(Z.tilt,tilt,ez(ld?22:9));Z.roll=mix(Z.roll,roll,ez(10));Z.hx=mix(Z.hx,hx,ez(9));Z.hz=mix(Z.hz,hz,ez(8));
    const unit=h.unit/cam.k;let p=h.pos.slice(),R;const ctr=pl?0:fall?1:ch?1-sm(0,.7,c):0,base=mix(1.0,0,ctr);
    if(ld){const tum=!h.safe?cl(TT/1.26):1,a=tum<1?(1-Math.pow(1-tum,2))*Math.PI*4:0,hop=tum<1?h.hop:0;p[2]+=unit*(mix(1.0-drop,.60,Z.belly)+lift+hop-(h.wet?(pen?.62:.95)-.06*Math.sin(t*3):0));if(Z.slide)p=V(p,[.35*h.dir,-1,0],unit*Z.slide*(h.portrait?0:h.tight?.35:1));R=M(RZ(yaw),RX(-Z.tilt-a),RY(Z.roll))}
    else{p=V(p,cam.U,unit*base*.75);p[2]+=0;const fx=h.flip>0?-(1-Math.pow(1-Math.min(1,h.flip),2))*Math.PI*2:0;R=M(RY(Z.roll),RX(-Z.tilt+fx),RZ(fall?-bk*.3:0),RZ(h.spin||0))}
    return{root:M(T(...p),S(unit),R),rot:R,p,unit,flat,ld,ch,fall,pl}
  }

  // ---------- 그리기 ----------
  const HR={};
  function parts(h,a,cam){
    const C=WHO[h.who]||WHO.bear,t=h.t,L=[],add=(m,mt,fur)=>L.push([X[m],M(a.root,mt),fur||0]),I=T(0,0,0);add(C.body,I);add('pack',C.bird?T(0,-.13,-.04):I);add(C.tail,I,C.bird?.03:C.ears?.085:.07);
    const hd=M(T(0,.02,C.bird?1.17:1.20),RZ(Z.hz),RX(-Z.hx));add(C.head,hd,C.bird?.026:C.ears?.034:.062);add(C.muzz,hd,.030);add(C.face,hd);if(h.hat&&X['hat'+h.hat]){const q=h.hat,z=q==='straw'?.40:q==='flower'?.36:q==='beret'?.38:q==='crown'?.36:.40;add('hat'+q,M(hd,T(0,-.02,z),RX(q==='straw'?.16:-.10),S((C.bird?.98:1.02)*(q==='crown'?1.16:q==='beret'||q==='flower'?1.10:1.12))))}else add('cap',hd);
    if(C.ears)for(const s of[-1,1]){ // 귀: 바람과 깡충 뛰는 박자에 맞춰 두 마디가 따로 흔들린다
      const w=h.mode==='fall'?1:h.mode==='chute'?.45:h.mode==='plane'?.7:.18,ph=t*(h.mode==='land'?9:14)+s*.8,ln=h.mode==='fall'?-.10:h.mode==='plane'?.45:h.mode==='land'?.16+.5*Z.hp:.34,bd=h.mode==='fall'?.10:h.mode==='land'?(h.win?.25+.9*Z.hp:.95):.26;
      const e=M(hd,T(s*.215,-.03,.45),RY(s*(.20+.10*w*Math.sin(ph*.7))),RX(ln+.16*w*Math.sin(ph)));add('ear1',e,.030);add('ear2',M(e,T(0,0,.50),RX(bd+.34*w*Math.sin(ph-1.1)),RY(s*(.10+.16*w*Math.sin(ph*.8-.6)))),.030)}
    const sx=C.bird?.50:SHL[0];
    for(const s of[-1,1]){const sh=[sx*s,0,C.bird?.56:SHL[2]],tg=s<0?Z.hl:Z.hr,[el,wr]=ik(sh,tg,LA,LF,[s*.7,-.5,-.6]);add('arm1',along(sh,el,[0,1,0]));
      if(C.bird)add('wing',along(el,wr,[0,1,0]),.022);else{add('arm2',along(el,wr,[0,1,0]));add('paw',along(wr,V(wr,sub(wr,el)),[0,1,0]),.055)}HR[s]=at(a.root,V(wr,nm(sub(wr,el)),.05));
      const hp=[HIP[0]*s,HIP[1],C.bird?-.28:HIP[2]],f=s<0?Z.fl:Z.fr,[kn,an]=ik(hp,f,LT,LS,[s*.35,1,.1]);if(C.bird)add('legP',along(kn,an,[0,1,0]));else{add('leg1',along(hp,kn,[0,1,0]));add('leg2',along(kn,an,[0,1,0]))}
      const up=nm(mv(nm(sub(kn,an)),[0,0,1],a.flat*.85*(1-Z.belly))),x=nm(crs([-.25*s,1,.0001],up)),y=crs(up,x);add(C.bird?'footP':'foot',B(x,y,up,V(an,up,.04)))}
    return L}
  function scarf(h,a,cam){ // 목 뒤에서 바람을 따라 날리는 두 갈래
    const o=at(a.root,[0,h.who==='penguin'?-.28:-.22,.80]),u=a.unit,t=h.t,sp=h.mode==='fall'?1:h.mode==='chute'?.55:.0;const cw=(r,u,f)=>nm(V(V([cam.R[0]*r,cam.R[1]*r,cam.R[2]*r],cam.U,u),cam.F,f)),w=h.mode==='fall'?cw(-.75-h.bank*.6,1,-.25):h.mode==='chute'?cw(-.9-h.bank*.7-h.wind*.4,.28,-.35):h.mode==='plane'?cw(-h.dir,.22,-.15):nm(V(at(a.rot,[-.35*h.dir,-.62,0]),[0,0,-.75]));
    for(const s of[0,1]){const n=11,pts=[],L=(s?.95:1.25)*u*(h.mode==='land'?.62:1),sd=nm(crs(w,cam.F)),amp=h.mode==='land'?.02:.10;for(let i=0;i<=n;i++){const k=i/n,ph=t*(h.mode==='land'?2:13)-k*5.2+s*1.9;let q=V(o,w,L*k);q=V(q,sd,u*((s?-.16:.14)*Math.min(1,k*2.5)+amp*Math.sin(ph)*k));q=V(q,cam.F,u*(amp*.9*Math.cos(ph*.8)*k-.10*k));if(h.mode==='land')q[2]=Math.max(.15*u,q[2]);pts.push(q)}
      const nr=i=>{const d=nm(sub(pts[Math.min(n,i+1)],pts[Math.max(0,i-1)]));let m=nm(crs(d,sd));m=dot(m,cam.F)>0?m.map(x=>-x):m;return nm(V(m,d,.0))};const wd=i=>nm(V(V(sd,cam.F,.45*Math.sin(t*6-i*.55+s*2)),w,-.25*Math.sin(t*7-i*.5)));strip(pts,wd,k=>u*(.115+.03*k),5,nr)}
  }
  const H={};
  H.draw=(cam0,h,env,pass)=>{
    const d=[h.pos[0]-cam0.x,h.pos[1]-cam0.y,h.pos[2]-cam0.z],depth=Math.max(4,d[1]*cam0.F[1]+d[2]*cam0.F[2]),cam=Object.assign({},cam0,{k:cam0.f/depth}),a=pose(h,cam);dn=0;
    const L=parts(h,a,cam),u=a.unit;let can=null,crump=0;
    // 낙하산
    if(h.mode==='chute'||h.mode==='land'){const D=DES[h.design]||DES.basic,w=h.wing*.86;
      if(h.mode==='chute'){const p=cl(h.chute/.62),b=p<1?1+2.4*Math.pow(p-1,3)+1.4*Math.pow(p-1,2):1,cs=.18+.82*b,base=at(a.root,[0,0,1.66]),ln=h.pitch*.20+h.swing*.0;
        can=M(T(...base),RY(h.swing*1.25+h.bank*.22),RX(-ln+.10*h.flare),RZ(-h.bank*.18),S(u*w*cs,u*w*mix(.45,1,b),u*w*(1.30-.30*p)*mix(.72,1,b)));h.can=can;
        for(const[q,s]of TIES)rope(at(can,q),HR[s?1:-1],u*.0095,cam);for(const s of[-1,1]){const g=HR[s];strip([V(g,[0,0,1],u*.20),V(g,[0,0,1],-.02*u)],cam.R,u*.045,8,()=>nm(sub([cam.x,cam.y,cam.z],g)))}}
      else if(h.can0!==0){const TT=h.T,f=1-Math.pow(1-cl(TT/.95),3),fl=cl((TT-.05)/.8);crump=fl;const bs=V(h.pos,[h.dir*u*2.9*f,u*1.1*f,u*(3.6*(1-fl*fl)+.0)]);can=M(T(...bs),RZ(h.dir*.35*f),RY(h.dir*.35*fl*(1-fl)),S(u*w*(1+.10*fl),u*w*(1+.15*fl),u*w*mix(1,.34,fl*fl)),T(0,0,mix(0,-CZ+.12,fl)))}
      if(can)L.push([X.can,can,0,D,crump])}
    if(h.plane){const q=h.plane,pu=u*q.s,o=V(V(V(h.pos,cam.R,q.x/cam.k),cam.U,q.y/cam.k),cam.F,q.back*u),m=M(T(...o),S(pu),RZ(q.dir<0?Math.PI:0),RY(-.06-(q.up||0)),RX(Math.sin(h.t*1.7)*.05*q.dir));L.push([X.plane,m,0]);L.push([X.prop,M(m,T(2.14,0,0),RX(h.t*31)),0])}
    if(!h.plane||h.plane.back>.5)scarf(h,a,cam);else scarf(h,a,cam);
    const solid=dn/9;if(h.fever>0){const s=u*h.big,n=16,pts=[],q0=V(h.pos,cam.F,u*(h.mode==='chute'?3.4:1.3)),UP=cam.H*.62/cam.k;for(let i=0;i<=n;i++){const k=i/n;pts.push(V(V(q0,cam.U,UP*k-.2*u),cam.R,(Math.sin(h.t*9-k*9)*k*22-h.vx*.13*k*k)/cam.k))}strip(pts,cam.R,u*.78*(h.mode==='chute'?1.25:1),13,()=>[0,0,1],k=>h.fever*(1-k*.35))}
    gl.bindBuffer(gl.ARRAY_BUFFER,dvb);if(dn)gl.bufferSubData(gl.ARRAY_BUFFER,0,DY.subarray(0,dn));
    const set=(q)=>{gl.useProgram(q.p);gl.uniformMatrix4fv(q.u.uVP,false,cam.VP);gl.uniform1f(q.u.uT,h.t);return q.u};
    // 땅에 드리운 진짜 모양 그림자 (겹쳐도 한 번만 어두워지게 스텐실 사용)
    const al=h.shadow;if(al>.01){const s=set(PS),z=.35+(h.gz||0),pr=B([1,0,0],[0,1,0],[.62,.48,0],[-z*.62,-z*.48,z]);gl.uniform1f(s.uAl,al);gl.uniform1f(s.uSh,-1);gl.uniform1f(s.uLen,0);gl.uniform3f(s.uBlow,0,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.disable(gl.CULL_FACE);for(const q of L){if(q[0]===X.prop)continue;gl.uniform1f(s.uCrump,q[4]||0);gl.uniform1f(s.uFill,0);gl.uniformMatrix4fv(s.uM,false,mul(pr,q[1]));gl.bindVertexArray(q[0].va);gl.drawArrays(gl.TRIANGLES,0,q[0].n)}gl.disable(gl.STENCIL_TEST);gl.depthMask(true);gl.disable(gl.BLEND)}
    const s=set(P),SK=WHO[h.who]||WHO.bear;env(s);[['uF1',SK.f[0]],['uF2',SK.f[1]],['uF3',SK.f[2]],['uSu',SK.su],['uSc',SCARF[h.scarf]||SK.sc]].forEach(([k,v])=>gl.uniform3f(s[k],...v));gl.disable(gl.CULL_FACE);gl.uniform1f(s.uShade,h.mode==='chute'?.94:1);gl.uniform1f(s.uGl,h.glow||0);{const q=PLANE[h.paint]||PLANE.classic;gl.uniform3f(s.uPl,...q[0]);gl.uniform3f(s.uPt,...q[1])}const bl=h.mode==='fall'?[-h.bank*.06*u,0,.05*u]:[-.03*u*(h.wind||0),0,-.02*u];gl.uniform3f(s.uBlow,...bl);
    for(const q of L){if(q[0]===X.prop)continue;gl.uniformMatrix4fv(s.uM,false,q[1]);gl.uniform1f(s.uSh,0);gl.uniform1f(s.uLen,0);gl.uniform1f(s.uCrump,q[4]||0);gl.uniform1f(s.uFill,q[4]?.3:h.mode==='chute'?1:0);if(q[3]){gl.uniform1f(s.uDz,q[3][0]);gl.uniform3f(s.uA,...q[3][1]);gl.uniform3f(s.uB,...q[3][2])}gl.bindVertexArray(q[0].va);gl.drawArrays(gl.TRIANGLES,0,q[0].n);
      if(q[2]){const n=World3D.q>1?14:8;gl.uniform1f(s.uSh,n);gl.uniform1f(s.uLen,q[2]);gl.drawArraysInstanced(gl.TRIANGLES,0,q[0].n,n)}}
    gl.uniform1f(s.uSh,0);gl.uniform1f(s.uCrump,0);gl.uniformMatrix4fv(s.uM,false,T(0,0,0));gl.bindVertexArray(dva);gl.drawArrays(gl.TRIANGLES,0,solid);
    const pr=L.find(q=>q[0]===X.prop);H.late=()=>{if(!(dn/9>solid)&&!pr)return;const s=set(P);env(s);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.uniform1f(s.uSh,0);gl.uniform1f(s.uLen,0);gl.uniform1f(s.uCrump,0);gl.uniform1f(s.uShade,1);gl.uniform1f(s.uGl,0);if(dn/9>solid){gl.uniformMatrix4fv(s.uM,false,T(0,0,0));gl.bindVertexArray(dva);gl.drawArrays(gl.TRIANGLES,solid,dn/9-solid)}if(pr){gl.uniformMatrix4fv(s.uM,false,pr[1]);gl.bindVertexArray(pr[0].va);gl.drawArrays(gl.TRIANGLES,0,pr[0].n)}gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)};
    gl.bindVertexArray(null)};
  return H};
