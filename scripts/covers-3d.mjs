// Renders the Star Trek posts' covers as small ray-traced 3D scenes. Run with: node scripts/covers-3d.mjs weapons|warp|shields [width] [out.jpg]
// Needs Playwright with Chromium, which the site itself does not use.
import { createRequire } from 'node:module';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright');

const POSTS = { weapons: 'star-trek-weapons', warp: 'science-of-warp-drive', shields: 'star-trek-shields' };
const SCENE = process.argv[2] in POSTS ? process.argv[2] : 'weapons';
const W = Number(process.argv[3] ?? 2400), H = Math.round((W * 630) / 1200);
const OUT = process.argv[4] ?? `src/content/posts/${POSTS[SCENE]}/cover.jpg`;

const common = `#version 300 es
precision highp float; out vec4 o; uniform vec2 R;
const vec3 GUN = vec3(2.85,.47,.38), FOE = vec3(11.6,3.15,.25), HIT = vec3(9.75,2.55,.15);
const vec3 T1 = vec3(5.3,.45,-.95), T2 = vec3(7.5,1.15,-.50);
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*noise(p); p=p*2.03+7.1; a*=.5; } return s; }
float ell(vec3 p, vec3 r){ float a=length(p/r), b=length(p/(r*r)); return a*(a-1.)/b; }
float box(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
const vec3 SC = vec3(1.75,.34,0.);
float saucer(vec3 p){
  vec3 q=p-SC; float r=length(q.xz);
  float d=ell(q,vec3(1.62,.20,1.62));
  d=smin(d,ell(q-vec3(-.05,.14,0),vec3(.52,.17,.52)),.10);
  d=min(d,ell(q-vec3(-.05,.30,0),vec3(.19,.09,.19)));
  return smin(d,ell(q-vec3(0,-.16,0),vec3(.40,.16,.40)),.1);
}
float nacelle(vec3 p){ vec3 q=vec3(p.x+1.75,p.y-.52,abs(p.z)-1.16);
  float taper=1.-.18*smoothstep(0.,1.4,-q.x); q.yz/=taper;
  float x=max(abs(q.x)-1.15,0.); return (length(vec3(x,q.y*1.12,q.z))-.19)*.85; }
float ship(vec3 p){
  float d=saucer(p);
  vec3 q=p-vec3(-.75,-.42,0); d=smin(d,ell(q,vec3(1.55,.33,.37)),.06);
  vec3 n=p-vec3(.35,-.03,0); n.x-=n.y*.9; d=smin(d,box(n,vec3(.46,.36,.085),.06),.12);
  vec3 a=vec3(p.x+1.55,p.y+.38,abs(p.z)-.2); vec2 ab=vec2(.84,.90); float h=clamp(dot(a.yz,ab)/dot(ab,ab),0.,1.);
  a.x+=h*.28; vec2 c=a.yz-ab*h; d=smin(d,max(length(c)-.045,abs(a.x)-.30),.05);
  return min(d,nacelle(p));
}
float foe(vec3 p){
  p-=FOE; float c=cos(2.75),s=sin(2.75); p.xz=mat2(c,-s,s,c)*p.xz; p.xy=mat2(.97,.24,-.24,.97)*p.xy;
  float d=ell(p-vec3(-.5,0,0),vec3(1.1,.34,.44));
  d=smin(d,ell(p-vec3(1.25,.02,0),vec3(.52,.19,.30)),.12);
  d=smin(d,box(p-vec3(.45,0,0),vec3(.8,.09,.11),.05),.18);
  vec3 w=p; w.z=abs(w.z); w.x+=w.z*.55; w.y+=w.z*w.z*.20;
  d=smin(d,max(box(w-vec3(-.35,0,.85),vec3(.62-.16*w.z,.055,.95),.03),-5.),.14);
  return min(d,ell(w-vec3(.05,0,1.78),vec3(.85,.10,.10)));
}
float map(vec3 p){ return min(ship(p),foe(p)); }
vec3 nrm(vec3 p,float e){ vec2 k=vec2(1,-1)*e; return normalize(k.xyy*map(p+k.xyy)+k.yyx*map(p+k.yyx)+k.yxy*map(p+k.yxy)+k.xxx*map(p+k.xxx)); }
float march(vec3 ro,vec3 rd,float far){ float t=.05; for(int i=0;i<170;i++){ float d=map(ro+rd*t); if(d<.0006*t) return t; t+=d*.85; if(t>far) break; } return -1.; }
float shadow(vec3 ro,vec3 rd){ float t=.03,s=1.; for(int i=0;i<36;i++){ float d=map(ro+rd*t); s=min(s,14.*d/t); t+=clamp(d,.02,.3); if(s<.01||t>5.) break; } return clamp(s,0.,1.); }
float ln(float x,float w){ float f=abs(fract(x)-.5); return smoothstep(.5-w,.5,f); }
// Closest approach of a view ray to a segment: distance, and depth along the ray.
vec3 seg(vec3 ro,vec3 rd,vec3 a,vec3 b){ vec3 u=b-a,w=ro-a; float B=dot(rd,u),C=dot(u,u),D=dot(rd,w),E=dot(u,w); float s=clamp((E-B*D)/(C-B*B),0.,1.); float t=max(dot(a+u*s-ro,rd),0.); return vec3(length(ro+rd*t-a-u*s),t,s); }
vec3 sky(vec3 d){
  float n=fbm(d*2.6+vec3(0,1.3,4.)), m=fbm(d*5.5+n*2.2+3.);
  vec3 c=vec3(.006,.010,.020);
  c+=vec3(.035,.10,.21)*pow(smoothstep(.38,.85,n),1.4)*(.45+1.3*m);
  c+=vec3(.16,.065,.03)*pow(smoothstep(.46,.86,m),2.)*smoothstep(-.2,.5,d.y+.35*d.z);
  for(int k=0;k<3;k++){ float s=90.+float(k)*85.; vec3 g=d*s,i=floor(g); float h=hash(i+float(k)*31.);
    if(h>.985){ vec3 f=fract(g)-.5; float b=pow((h-.985)/.015,3.); c+=mix(vec3(1,.85,.7),vec3(.7,.85,1),hash(i+5.))*(.25+1.6*b)*exp(-dot(f,f)*(70.-30.*b)); } }
  return c;
}
vec3 flare(vec2 uv,vec2 c,float s,vec3 col){ vec2 d=(uv-c)/s; float r=length(d),a=atan(d.y,d.x);
  float spikes=pow(abs(cos(a*3.+.35)),60.)+.6*pow(abs(cos(a*4.+1.1)),90.);
  return col*(.030/(r*r+.008)+.10*spikes/(r*r*1.6+.05)*exp(-r*.9))+vec3(1,.90,.74)*exp(-r*r*60.)*2.4; }
// Hull colors, panel lines, windows and engine glow. 'gun' lights up the phaser strip near a point.
void hull(vec3 p,vec3 n,vec3 gun,inout vec3 base,inout vec3 em){
    vec3 q=p-SC; float rr=length(q.xz),an=atan(q.z,q.x);
    bool sau=saucer(p)<.012, nac=nacelle(p)<.012;
    if(sau){
      float pl=max(ln(rr*5.,.035),ln(an*36./6.2832,.05)*step(.5,rr));
      vec2 cell=vec2(floor(rr*5.),floor(an*36./6.2832)); base*=.84+.26*hash(vec3(cell,3.)); base*=1.-.45*pl;
      float ring=(1.-smoothstep(.045,.055,abs(rr-1.16)))*step(0.,q.y); base=mix(base,vec3(.05,.055,.065),ring);
      float rg=exp(-pow(distance(p,gun)*3.2,2.)); em+=ring*vec3(1.,.42,.10)*rg*9.;
      float win=step(.72,hash(vec3(floor(an*60.),floor(q.y*42.),1.)))*step(abs(fract(an*60.)-.5),.26)*step(abs(fract(q.y*42.)-.5),.24);
      em+=vec3(1.,.86,.58)*win*(step(1.44,rr)*step(abs(q.y),.095)+step(rr,.5)*step(.10,q.y))*1.5;
    } else if(nac){
      vec3 k=vec3(p.x+1.75,p.y-.52,abs(p.z)-1.16);
      base*=.86-.35*ln(k.x*4.,.04);
      float st=(1.-smoothstep(.040,.062,abs(k.y-.01)))*(1.-smoothstep(.94,1.02,abs(k.x+.1))); em+=vec3(.16,.50,1.)*st*1.9; base*=1.-st*.8;
      float cap=smoothstep(1.13,1.18,k.x); em+=vec3(1.,.20,.06)*cap*(1.3+.7*noise(k*26.)); base*=1.-cap*.7;
    } else {
      base*=.80+.24*hash(floor(vec3(p.x*5.,p.y*7.,3.))); base*=1.-.4*max(ln(p.x*5.,.03),ln(p.y*7.,.03));
      float win=step(.80,hash(vec3(floor(p.x*17.),floor(p.y*13.),7.)))*step(abs(fract(p.x*17.)-.5),.22)*step(abs(fract(p.y*13.)-.5),.14);
      em+=vec3(1.,.86,.58)*win*1.3*step(.55,abs(n.z));
    }
}
`;

// A phaser beam and two photon torpedoes, fired at a shielded ship.
const weapons = `
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y; uv.x=-uv.x;
  vec3 ro=vec3(-5.3,2.55,-4.15), ta=vec3(2.6,.72,-.30), f=normalize(ta-ro), r=normalize(cross(f,vec3(.05,1,.0))), u=cross(r,f);
  const float Z=2.2; vec3 rd=normalize(uv.x*r+uv.y*u+Z*f);
  vec3 L=normalize(vec3(.35,.62,.70)), col=sky(rd);
  float t=march(ro,rd,40.), far=t<0.?1e3:t;
  if(t>0.){
    vec3 p=ro+rd*t,n=nrm(p,.0007*t); bool hero=ship(p)<foe(p);
    vec3 base=vec3(.36,.41,.48),em=vec3(0); float gloss=40.;
    if(hero){ hull(p,n,GUN,base,em);
    } else { base=vec3(.20,.30,.25)*(.7+.5*hash(floor(p*7.))); em+=vec3(.2,1.,.45)*step(.93,hash(floor(p*13.)))*.9; }
    float sh=shadow(p+n*.01,L),ao=clamp(map(p+n*.12)/.12,0.,1.)*.6+.4*clamp(map(p+n*.4)/.4,0.,1.);
    vec3 h=normalize(L-rd); float fr=pow(1.-max(dot(n,-rd),0.),4.);
    vec3 lit=vec3(1.0,.95,.88)*1.05*max(dot(n,L),0.)*sh + vec3(.045,.075,.13)*(.55+.45*n.y)*ao + vec3(.08,.16,.30)*max(dot(n,normalize(vec3(-.5,.1,-.8))),0.)*ao;
    vec3 add=vec3(0);
    for(int i=0;i<4;i++){ vec3 lp=i==0?GUN+vec3(.5,.22,.2):i==1?T1:i==2?HIT:GUN+vec3(1.9,.35,.7); vec3 v=lp-p; float d2=dot(v,v); add+=(i==2?vec3(1.3,.9,.55)*2.2:vec3(1.,.40,.10)*(i==1?.9:.75))*max(dot(n,v)/sqrt(d2),0.)/(d2+.15); }
    col=base*(lit+add)+em+vec3(1)*pow(max(dot(n,h),0.),gloss)*.35*sh+vec3(.20,.34,.55)*fr*.5*ao;
  }
  // Shield around the target, brightest where the beam lands.
  { vec3 e=vec3(2.35,1.45,2.35),oc=(ro-FOE)/e,dd=rd/e; float a=dot(dd,dd),b=dot(oc,dd),c=dot(oc,oc)-1.,D=b*b-a*c;
    if(D>0.){ float s=(-b-sqrt(D))/a; if(s<far){ vec3 p=ro+rd*s,n=normalize((p-FOE)/(e*e)); float g=pow(1.-abs(dot(n,rd)),2.2),q=distance(p,HIT);
      float hex=.6+.4*noise(p*6.); float rip=.5+.5*sin(q*13.);
      col+=vec3(.14,.50,1.)*(g*.42+exp(-q*1.5)*(.25+.75*rip)*hex)*.95; } } }
  // Phaser beam.
  { vec3 s=seg(ro,rd,GUN,HIT); if(s.y<far+.15){ float w=.020+.004*s.y*.2; float d=s.x;
      col+=vec3(1.,.36,.07)*(.0042/(d*d+.0016)*.55+.055/(d+.06)*.35)+vec3(1.,.90,.70)*(1.-smoothstep(w*.3,w*1.5,d))*2.6; } }
  #define PR(P) (vec2(dot(P-ro,r),dot(P-ro,u))*Z/dot(P-ro,f))
  // Torpedoes, with short trails, then the impact and the muzzle.
  { vec3 dir=normalize(T2-T1); for(int i=0;i<2;i++){ vec3 P=i==0?T1:T2; vec3 s=seg(ro,rd,P-dir*1.5,P); if(s.y<far) col+=vec3(1.,.22,.05)*.0045/(s.x*s.x+.003)*s.z*s.z*.5;
      if(length(P-ro)<far) col+=flare(uv,PR(P),i==0?.23:.15,vec3(1.,.27,.06)); } }
  col+=flare(uv,PR(HIT),.20,vec3(1.,.55,.20))*.9;
  col+=vec3(1.,.5,.15)*.010/(dot(uv-PR(GUN),uv-PR(GUN))+.006)*.55;
  col*=1.-.20*dot(uv*vec2(.5,.8),uv*vec2(.5,.8));
  col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
  o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2))+(hash(vec3(gl_FragCoord.xy,1.))-.5)/255.,1);
}`;

// The ship in a warp bubble, above a sheet of space shaped by Alcubierre's math:
// the sheet rises where space expands behind the ship, and drops where it contracts ahead.
const warp = `
const float BR=2.9, BS=1.15; const vec3 C=vec3(-.1,-1.55,0.);
float th(float x){ return (exp(x)-exp(-x))/(exp(x)+exp(-x)); }
float sech2(float x){ float c=(exp(x)+exp(-x))*.5; return 1./(c*c); }
// Expansion of space: (x / r) df/dr, for a ship moving toward +x.
float theta(vec2 q){ float r=length(q)+1e-4; return q.x/r*BS*(sech2(min(BS*(r+BR),20.))-sech2(min(BS*(r-BR),20.)))/(2.*th(BS*BR)); }
float sheet(vec2 q){ return C.y+theta(q-C.xz)*2.3; }
// Stars stretched into streaks that stream away from the direction of travel.
vec3 streaks(vec3 d){
  float ang=atan(d.z,d.y), c=acos(clamp(d.x,-1.,1.)); vec3 s=vec3(0);
  for(int k=0;k<3;k++){ float n=260.+float(k)*190.; float id=floor(ang*n/6.2832); float h=hash(vec3(id,float(k),2.)),h2=hash(vec3(id,float(k),9.));
    if(h>.52){ float w=abs(fract(ang*n/6.2832)-.5)*6.2832/n*sin(c); float start=.10+h2*1.75, len=.10+.55*hash(vec3(id,float(k),4.))*c; float a=smoothstep(start,start+.03,c)*(1.-smoothstep(start+len*.4,start+len,c));
      s+=mix(vec3(.55,.78,1.),vec3(1.,.72,.52),smoothstep(.9,2.4,c))*exp(-w*w*9e5)*a*(.35+1.5*pow(h2,3.)); } }
  return s; }
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y; uv.x=-uv.x;
  vec3 ro=vec3(-7.6,3.5,-7.4), ta=vec3(1.05,-.50,.10), f=normalize(ta-ro), r=normalize(cross(f,vec3(.03,1,0))), u=cross(r,f);
  vec3 rd=normalize(uv.x*r+uv.y*u+2.55*f), L=normalize(vec3(.45,.70,.55));
  vec3 col=sky(rd)*.75+streaks(rd)*mix(.16,.85,smoothstep(-.22,-.02,rd.y));
  vec3 fwd=vec3(1,0,0); float ahead=max(dot(rd,fwd),0.); col+=vec3(.20,.48,1.)*(pow(ahead,30.)*.34+pow(ahead,300.)*1.2);
  float t=-1.,tt=.05; for(int i=0;i<170;i++){ float d=ship(ro+rd*tt); if(d<.0006*tt){ t=tt; break; } tt+=d*.85; if(tt>40.) break; }
  // The sheet: march to each crossing of the height field and draw its glowing grid there.
  vec3 glow=vec3(0),front=vec3(0); float tp=3.,hp=(ro+rd*tp).y-sheet((ro+rd*tp).xz),veil=1.,veilFront=1.;
  for(int i=0;i<420;i++){ float tn=tp+.045+tp*.003; vec3 p=ro+rd*tn; float h=p.y-sheet(p.xz);
    if(h*hp<0.){ float a=tp,b=tn; for(int k=0;k<9;k++){ float m=(a+b)*.5; vec3 q=ro+rd*m; if((q.y-sheet(q.xz))*hp>0.) a=m; else b=m; }
      vec3 q=ro+rd*b; float z=theta(q.xz-C.xz),e=.02; vec2 gr=vec2(sheet(q.xz+vec2(e,0))-sheet(q.xz-vec2(e,0)),sheet(q.xz+vec2(0,e))-sheet(q.xz-vec2(0,e)))/(2.*e);
      vec3 n=normalize(vec3(-gr.x,1.,-gr.y)); float px=b/(R.y*1.07)/max(abs(dot(n,rd)),.12);
      vec2 g=abs(fract(q.xz*2.2+.5)-.5)/2.2; float w=.010+px*.7; float l=max(exp(-g.x*g.x/(w*w)),exp(-g.y*g.y/(w*w))), halo=max(exp(-g.x*16.),exp(-g.y*16.));
      float fade=exp(-pow(length((q.xz-C.xz)*vec2(.13,.15)),4.)), m=clamp(abs(z)*1.75,0.,1.);
      vec3 tint=z>0.?vec3(1.,.46,.14):vec3(.16,.52,1.); tint=mix(vec3(.20,.34,.55),tint,m);
      vec3 em=tint*(l*(.34+2.2*m)+halo*(.03+.30*m)+.10*m+.02)*fade;
      bool inFront=t<0.||b<t; if(inFront){ glow+=em*veil; } veil*=1.-.55*fade*(.35+.65*m); if(inFront) veilFront=veil; }
    tp=tn; hp=h; if(tp>34.) break; }
  if(t>0.){
    vec3 p=ro+rd*t; vec2 k=vec2(1,-1)*.0007*t; vec3 n=normalize(k.xyy*ship(p+k.xyy)+k.yyx*ship(p+k.yyx)+k.yxy*ship(p+k.yxy)+k.xxx*ship(p+k.xxx));
    vec3 base=vec3(.36,.41,.48),em=vec3(0); hull(p,n,vec3(99.),base,em);
    float s=1.,tt2=.03; for(int i=0;i<36;i++){ float d=ship(p+n*.01+L*tt2); s=min(s,14.*d/tt2); tt2+=clamp(d,.02,.3); if(s<.01||tt2>5.) break; } s=clamp(s,0.,1.);
    float ao=clamp(ship(p+n*.12)/.12,0.,1.)*.6+.4*clamp(ship(p+n*.4)/.4,0.,1.), fr=pow(1.-max(dot(n,-rd),0.),4.);
    vec3 lit=vec3(1.,.96,.9)*1.05*max(dot(n,L),0.)*s+vec3(.05,.08,.14)*(.55+.45*n.y)*ao+vec3(.10,.28,.60)*max(n.x,0.)*.9*ao+vec3(.75,.32,.10)*max(dot(n,normalize(vec3(-.75,-.6,-.1))),0.)*.65*ao+vec3(.08,.16,.30)*max(dot(n,normalize(vec3(-.5,.1,-.8))),0.)*ao;
    col=base*lit+em+vec3(1)*pow(max(dot(n,normalize(L-rd)),0.),40.)*.35*s+vec3(.25,.45,.75)*fr*.6*ao;
  }
  col=col*veilFront+glow;
  // The calm bubble around the ship, faint except at its edge.
  { vec3 e=vec3(3.55,1.75,2.35),c0=vec3(-.1,.05,0),oc=(ro-c0)/e,dd=rd/e; float a=dot(dd,dd),b=dot(oc,dd),D=b*b-a*(dot(oc,oc)-1.);
    if(D>0.){ vec3 n=normalize((ro+rd*(-b-sqrt(D))/a-c0)/(e*e)); float g=pow(1.-abs(dot(n,rd)),3.5); col+=mix(vec3(1.,.50,.22),vec3(.25,.62,1.),smoothstep(-.7,.5,n.x))*g*.24; } }
  col*=1.-.20*dot(uv*vec2(.5,.8),uv*vec2(.5,.8));
  col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
  o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2))+(hash(vec3(gl_FragCoord.xy,1.))-.5)/255.,1);
}`;

// The ship inside its shield, which spreads out an enemy's beam and stops a torpedo.
const shields = `
const vec3 E=vec3(3.75,1.75,2.55), C0=vec3(-.1,.02,0.), ENEMY=vec3(17.0,3.95,.2);
vec3 onShield(vec3 d){ return C0+d/length(d/E); }
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y; uv.x=-uv.x;
  vec3 BEAM=onShield(vec3(2.9,1.05,-.25)), TORP=onShield(vec3(2.3,-.28,-1.75));
  vec3 ro=vec3(-7.3,3.35,-6.3), ta=vec3(1.2,.56,.0), f=normalize(ta-ro), r=normalize(cross(f,vec3(.05,1,0))), u=cross(r,f);
  const float Z=2.85; vec3 rd=normalize(uv.x*r+uv.y*u+Z*f), L=normalize(vec3(.35,.62,.70)), col=sky(rd);
  // Both ships. The attacker is the shared enemy, moved farther away.
  vec3 off=FOE-ENEMY; float t=-1.,tt=.05; bool hero=true;
  for(int i=0;i<200;i++){ vec3 p=ro+rd*tt; float a=ship(p),b=foe(p+off),d=min(a,b); if(d<.0006*tt){ t=tt; hero=a<b; break; } tt+=d*.85; if(tt>45.) break; }
  float far=t<0.?1e3:t;
  if(t>0.){
    vec3 p=ro+rd*t; vec2 k=vec2(1,-1)*.0007*t;
    #define D(q) (hero?ship(q):foe((q)+off))
    vec3 n=normalize(k.xyy*D(p+k.xyy)+k.yyx*D(p+k.yyx)+k.yxy*D(p+k.yxy)+k.xxx*D(p+k.xxx));
    vec3 base=vec3(.36,.41,.48),em=vec3(0);
    if(hero) hull(p,n,vec3(99.),base,em); else { base=vec3(.20,.30,.25)*(.7+.5*hash(floor((p+off)*7.))); em+=vec3(.2,1.,.45)*step(.93,hash(floor((p+off)*13.)))*.9; }
    float s=1.,t2=.03; for(int i=0;i<36;i++){ float d=D(p+n*.01+L*t2); s=min(s,14.*d/t2); t2+=clamp(d,.02,.3); if(s<.01||t2>5.) break; } s=clamp(s,0.,1.);
    float ao=clamp(D(p+n*.12)/.12,0.,1.)*.6+.4*clamp(D(p+n*.4)/.4,0.,1.), fr=pow(1.-max(dot(n,-rd),0.),4.);
    vec3 lit=vec3(1.,.95,.88)*1.0*max(dot(n,L),0.)*s+vec3(.045,.08,.15)*(.55+.45*n.y)*ao+vec3(.08,.16,.30)*max(dot(n,normalize(vec3(-.5,.1,-.8))),0.)*ao;
    if(hero){ vec3 v=BEAM-p; float d2=dot(v,v); lit+=vec3(.35,.95,.75)*2.6*max(dot(n,v)/sqrt(d2),0.)/(d2+.3); v=TORP-p; d2=dot(v,v); lit+=vec3(1.,.48,.14)*2.6*max(dot(n,v)/sqrt(d2),0.)/(d2+.3); }
    col=base*lit+em+vec3(1)*pow(max(dot(n,normalize(L-rd)),0.),40.)*.35*s+vec3(.20,.34,.55)*fr*.5*ao;
  }
  // The shield: near and far walls, a bright rim, and ripples around each hit.
  { vec3 oc=(ro-C0)/E,dd=rd/E; float a=dot(dd,dd),b=dot(oc,dd),q=b*b-a*(dot(oc,oc)-1.);
    if(q>0.) for(int i=0;i<2;i++){ float s=(-b+(i==0?-1.:1.)*sqrt(q))/a; if(s>far) continue;
      vec3 p=ro+rd*s,n=normalize((p-C0)/(E*E)); float g=pow(1.-abs(dot(n,rd)),2.6),w=i==0?1.:.45;
      float d1=distance(p,BEAM),d2=distance(p,TORP),tex=.65+.35*noise(p*5.);
      float r1=.5+.5*sin(d1*11.),r2=.5+.5*sin(d2*12.);
      col+=vec3(.14,.50,1.)*(g*.62+.012)*w;
      col+=(vec3(.16,.62,1.)*exp(-d1*.85)*(.06+1.25*r1*r1*r1)+vec3(.35,1.,.72)*exp(-d1*3.2)*.8)*tex*w*1.05;
      col+=(vec3(.16,.55,1.)*exp(-d2*.95)*(.06+1.25*r2*r2*r2)+vec3(1.,.50,.16)*exp(-d2*2.6)*.9)*tex*w; } }
  // The enemy's beam, which ends at the shield.
  { vec3 s=seg(ro,rd,ENEMY+vec3(-1.5,-.15,-.1),BEAM); if(s.y<far+.15){ float w=.016+.0026*s.y,d=s.x;
      col+=vec3(.16,1.,.46)*(.0036/(d*d+.0018)*.5+.055/(d+.07)*.30)+vec3(.80,1.,.88)*(1.-smoothstep(w*.3,w*1.5,d))*2.2; } }
  #define PR(P) (vec2(dot(P-ro,r),dot(P-ro,u))*Z/dot(P-ro,f))
  col+=flare(uv,PR(BEAM),.20,vec3(.25,1.,.62))*.75;
  // A second torpedo on its way in, with a short trail.
  { vec3 P=mix(TORP,ENEMY,.36),q=normalize(ENEMY-TORP),s=seg(ro,rd,P+q*1.8,P); if(s.y<far) col+=vec3(1.,.22,.05)*.0045/(s.x*s.x+.003)*s.z*s.z*.5;
    col+=flare(uv,PR(P),.17,vec3(1.,.27,.06)); }
  // The torpedo bursting against the outside of the shield.
  { vec2 c=PR(TORP),d=uv-c; float l=length(d),an=atan(d.y,d.x),sp=.55+.45*noise(vec3(cos(an)*5.,sin(an)*5.,l*6.));
    col+=flare(uv,c,.30,vec3(1.,.34,.08))*.9+vec3(1.,.42,.10)*exp(-l*8.)*sp*1.1; }
  col*=1.-.20*dot(uv*vec2(.5,.8),uv*vec2(.5,.8));
  col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
  o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2))+(hash(vec3(gl_FragCoord.xy,1.))-.5)/255.,1);
}`;

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
const url = await page.evaluate(async ([src, w, h]) => {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const g = c.getContext('webgl2', { preserveDrawingBuffer: true });
  const p = g.createProgram();
  for (const [type, code] of [[g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 v=vec2(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1);gl_Position=vec4(v,0,1);}'], [g.FRAGMENT_SHADER, src]]) {
    const s = g.createShader(type); g.shaderSource(s, code); g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s));
    g.attachShader(p, s);
  }
  g.linkProgram(p); g.useProgram(p); g.viewport(0, 0, w, h); g.uniform2f(g.getUniformLocation(p, 'R'), w, h);
  g.enable(g.SCISSOR_TEST);
  for (let y = 0; y < h; y += 60) { g.scissor(0, y, w, 60); g.drawArrays(g.TRIANGLES, 0, 3); g.finish(); await new Promise((r) => setTimeout(r)); }
  return c.toDataURL('image/png');
}, [common + { weapons, warp, shields }[SCENE], W * 2, H * 2]);
await browser.close();
await sharp(Buffer.from(url.split(',')[1], 'base64')).resize(W).jpeg({ quality: 86, mozjpeg: true }).toFile(OUT);
