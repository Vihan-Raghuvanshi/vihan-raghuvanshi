import*as v from"three";import{seg as u,ease as m,clamp as R,mix as E,track as Et,shutter as Yt}from"../core/kit.js";import{CITY as K,cityPose as Bt,shiftLens as _t,eye as jt}from"../world/city.js";import{facadeGate as q}from"../world/facade.js";import{LANDING as Q}from"../data/landing.js";const{plate:x,tower:d,floors:w,light:$}=Q,k=H=>w.row86+(86-H)*w.pitch,It=x.horizon-d.y,wt=d.mast-d.x,$t=.45,yt=[[102,.42,.88,.29,.21],[95,1.06,1.69,.34,.23],[60,1.89,2.55,.5,.39],[35,2.75,3.41,.5,.39],[14,3.61,4.25,.5,.42],[10,4.45,5.18,.5,.4]],ct=.09,gt=Et([[0,102],[.88,101],[1.06,95.6],[1.69,94.5],[1.89,60.6],[2.55,59.5],[2.75,35.6],[3.41,34.5],[3.61,14.4],[4.25,13.6],[4.45,10.4],[5.18,9.6],[6.4,1]]),Mt=H=>new v.Vector3(...H.map(T=>T/255)),Xt=`
uniform vec2 uView, uAt, uSize;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec2 px = uAt + vec2(position.x, 1.0 - position.y) * uSize;
  gl_Position = vec4(px.x / uView.x * 2.0 - 1.0, 1.0 - px.y / uView.y * 2.0, 0.0, 1.0);
}`,Zt=`
uniform sampler2D uDepth;
uniform vec2 uView, uAt, uSize;
uniform float uRise;
varying vec2 vUv;
varying float vDepth;
void main() {
  vUv = uv;
  vDepth = textureLod(uDepth, uv, 0.0).r;
  vec2 px = uAt + vec2(position.x, 1.0 - position.y) * uSize;
  px.y -= uRise * vDepth;
  gl_Position = vec4(px.x / uView.x * 2.0 - 1.0, 1.0 - px.y / uView.y * 2.0, 0.0, 1.0);
}`,Jt=`
uniform sampler2D map;
uniform vec3 uHaze;
uniform float uAir, uPeach;
varying vec2 vUv;
varying float vDepth;
void main() {
  vec3 c = texture2D(map, vUv).rgb;
  // lower down there is more air between us and the city: it pales, which also keeps the words on it easy to read
  float below = smoothstep(0.62, 0.74, 1.0 - vUv.y);
  c = mix(c, uHaze, uAir * below * (1.0 - 0.45 * vDepth));
  // seen from the street on a phone, the greenish top of this sky is the peach and gray of the wider window
  float l = dot(c, vec3(0.3, 0.59, 0.11)), sky = smoothstep(0.48, 0.62, l) * (1.0 - smoothstep(0.0, 0.3, vDepth));
  c = mix(c, l * vec3(1.055, 0.99, 0.95), uPeach * sky * smoothstep(-0.01, 0.025, c.g - c.r));
  gl_FragColor = vec4(c, 1.0);
}`,Kt=`
uniform sampler2D map, uGrain;
uniform float uBlur, uSharp, uNoise, uAir;
uniform vec3 uHaze, uWarm;
uniform float uRow[5], uLit[5], uCol[${w.columns.length}];
varying vec2 vUv;
const vec2 CARD = vec2(${d.w}.0, ${d.h}.0);
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 t = 1.0 / CARD;
  vec4 c = texture2D(map, vUv);
  if (uSharp > 0.0) {
    vec4 n = 0.25 * (texture2D(map, vUv + vec2(t.x, 0.0)) + texture2D(map, vUv - vec2(t.x, 0.0)) + texture2D(map, vUv + vec2(0.0, t.y)) + texture2D(map, vUv - vec2(0.0, t.y)));
    c.rgb = clamp(c.rgb + (c.rgb - n.rgb) * uSharp, 0.0, c.a);
  }
  if (uBlur > 0.0) {
    float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    vec4 sum = vec4(0.0);
    for (int i = 0; i < 12; i++) sum += texture2D(map, vUv + vec2(0.0, uBlur * ((float(i) + jitter) / 6.0 - 1.0)));
    c = mix(c, sum / 12.0, smoothstep(t.y, t.y * 4.0, uBlur));
  }
  vec2 q = vec2(vUv.x, 1.0 - vUv.y) * CARD;
  // which window column and floor this pixel lies in
  float col = -1.0, inCol = 0.0;
  for (int i = 0; i < ${w.columns.length}; i++) {
    float d = abs(q.x - uCol[i]);
    float w = smoothstep(${(w.windowW/2+1).toFixed(1)}, ${(w.windowW/2-1).toFixed(1)}, d);
    if (w > 0.0) { inCol = w; col = float(i); }
  }
  float row = (q.y - ${w.row86.toFixed(1)}) / ${w.pitch.toFixed(3)};
  float floorNo = floor(row + 0.5), off = abs(row - floorNo) * ${w.pitch.toFixed(3)};
  float pane = inCol * smoothstep(${(w.windowH/2+1).toFixed(1)}, ${(w.windowH/2-1).toFixed(1)}, off);
  float shaft = step(${w.crown}.0, q.y);
  // a few windows are always lit
  float some = step(0.975, hash(vec2(col, floorNo))) * pane * shaft * step(0.0, col);
  float light = some * 0.55, glow = 0.0;
  for (int i = 0; i < 5; i++) {
    if (uLit[i] <= 0.0) continue;
    float d = q.y - uRow[i];
    float band = smoothstep(9.0, 6.0, abs(d));
    // every window of the floor, and the stone between them catches the light
    float windows = mix(step(3.0, mod(q.x, 9.0)), pane, shaft);
    light = max(light, uLit[i] * band * (0.34 + 0.66 * windows));
    glow = max(glow, uLit[i] * exp(-d * d / 700.0));
  }
  c.rgb = mix(c.rgb, uHaze * c.a, uAir * smoothstep(1500.0, 2900.0, q.y));
  c.rgb += (uWarm * 0.3) * glow * c.a * (1.0 - light);
  c.rgb = mix(c.rgb, uWarm * c.a, clamp(light, 0.0, 1.0));
  c.rgb += (texture2D(uGrain, vUv * vec2(${(d.w/256*1.3).toFixed(4)}, ${(d.h/256*1.3).toFixed(4)})).r - 0.5) * uNoise * c.a;
  gl_FragColor = c;
}`;function Qt(H){const{load:T,view:L,calm:p,content:S,len:zt}=H,Y=new v.Scene,bt=new v.OrthographicCamera(-1,1,1,-1,0,1);let V=[],z,b;const y=(t,o=document)=>o.querySelector(t),kt=y(".tower-words",S),te=y(".landing",S),N=y(".name",S),B=y(".say",S),ut=[...S.querySelectorAll(".res")],_=y(".floor",S),St=y("#top"),ee=y(".results",S),oe=y(".intro",S),mt=new Map,A=(t,o,e)=>{let n=mt.get(t);n||mt.set(t,n={}),n[o]!==e&&(n[o]=e,o[0]==="-"?t.style.setProperty(o,e):t.style[o]=e)},tt=document.documentElement.style;tt.setProperty("--l-ink",$.ink),tt.setProperty("--l-ink2",$.ink2),tt.setProperty("--l-paper",$.paper),tt.setProperty("--l-haze",$.haze.join(",")),S.classList.toggle("calm-tower",p);let f=null;const et=(t,o)=>{for(const e in o)t.style[e]=typeof o[e]=="number"?o[e]+"px":o[e]};function Ht(t){N.style.fontSize="100px";const o=Math.max(...[...N.children].map(e=>e.offsetWidth));o&&(N.style.fontSize=(100*t/o).toFixed(2)+"px")}function Lt(){const t=L.w,o=L.h,e=t/o<.8,n=Math.min(t/1536,o/799),s=e?Q.tall:Q.wide;let i,h,a,l,c,D,g;if(S.classList.toggle("tall",e),!e)l=[Math.max(19,29*n),Math.max(15,18*n),Math.max(17,23*n),Math.max(15,16*n)],i=Math.max(t*s.scaleW,o/s.scaleH),h=Math.max(0,Q.landmark*i-t*.865),a=Math.max(32,t*.055),c=o*.125;else{const r=Math.min(1,o/844);l=[Math.max(19,20*r),15,Math.max(17,18*r),15],i=Math.max(s.scale*o/844,t/x.w),h=Math.min(Math.max(0,Q.landmark*i-t*.5),x.w*i-t),a=Math.max(20,t*.058),c=o*.115}Ht(e?t-2*a:Math.min(t*.47,o*.98)),et(N,{left:a,top:c});const nt=c+N.offsetHeight;D=e?Math.max(232,t*.58):Math.min(t*.4,560*n+40),et(B,{left:a+(e?0:4),top:nt+o*(e?.025:.028),width:D}),[".role",".small",".line",".cue"].forEach((r,W)=>{y(r,B).style.fontSize=l[W]+"px"}),y(".line",B).style.marginTop=l[2]*.75+"px",y(".cue",B).style.marginTop=l[2]*1.1+"px",g=e?nt+o*s.tip:o*s.tip;const I=o*s.horizon,X=t*s.towerX,Z=(I-g)/(x.horizon-d.tip),st=e?t*.56:t*.4,U=e?Math.min(72,t*.185):Math.min(o*.2,t*.11),dt=e?17:Math.max(18,o*.032);for(const r of ut)et(r,{width:st}),r.querySelector("b").style.fontSize=U+"px",r.querySelector("span").style.fontSize=dt+"px";et(_,{left:a,top:o*$t}),_.style.setProperty("--n",U*.8+"px");const rt=e?1.3:1.65,J=r=>Z*E(1,rt,m.soft(u(r,.2,4.9)))*Math.exp(Math.log(2.2)*m.io(u(r,4.9,5.8))),vt=r=>E(E(X,e?t*.9:X+t*.02,m.soft(u(r,.2,1.6))),t*.5,m.soft(u(r,5.25,5.82))),O=o*$t,xt=It+(O-I)/Z,F=[[0,xt]];for(const[r,W,C,G,lt]of yt)F.push([W,k(r)-(G*o-O)/J(W)]),F.push([C,k(r)-(lt*o-O)/J(C)]);F.push([6.6,k(1)]);for(let r=1;r<F.length;r++)F[r][1]=Math.max(F[r][1],F[r-1][1]+2);const it=Et(F),M={W:t,H:o,tall:e,sp:i,off:h,hz:I,tx:X,t0:Z,left:a,colW:st,numSize:U,row:it,near:J,txAt:vt,ye:O,cardW:d.w};p&&Pt(M);for(const r of ut)r.numH=r.querySelector("b").offsetHeight,r.style.setProperty("--half",r.numH/2+"px");return M}function Pt(t){const{H:o}=t,e=k(10)-k(102)+340;t.calmT=o*.93/e,t.calmRow=k(102)-340+(t.ye-o*.03)/t.calmT}function ft(t){return p?t<1?{s:0,t:f.t0,c:f.row(0),tx:f.tx}:{s:3,t:f.calmT,c:f.calmRow,tx:f.tx}:{s:t,t:f.near(t),c:f.row(t),tx:f.txAt(t)}}const ot=(t,o)=>f.ye+(o-t.c)*t.t,j=new v.PerspectiveCamera,ht=new v.Vector3,Ut={};function Wt(t,o){const{W:e,H:n,sp:s}=f,i=Bt(L,t,Ut),h=jt(t,i);j.position.set(h.x+o*.04,h.y,h.z),j.rotation.set(i.pitch,i.yaw,0,"YXZ"),_t(j,L,i.f,i.hy,.3),j.updateMatrixWorld(),ht.set(K.tower.x,K.card.tipH-i.sink,K.tower.z).project(j);const a=(ht.x+1)/2*e,l=(1-ht.y)/2*n,c=i.f/(h.z-K.tower.z)*K.card.metre,D=R(700*s-a,0,Math.max(0,x.w*s-e));at(z,-D,i.hy*n-(x.horizon+x.ext)*s,x.w*s+4,x.h*s),z.uniforms.uRise.value=0,z.uniforms.uAir.value=.45,z.uniforms.uPeach.value=L.aspect<1?1:0,at(b,a-wt*c,l-(d.tip-d.y)*c,d.w*c,d.h*c);const g=b.uniforms;g.uSharp.value=0,g.uNoise.value=.02,g.uBlur.value=0,g.uAir.value=.3,g.uLit.value.fill(0)}function qt(t){if(t.digits)return t.digits;const o=y("b",t);return o.textContent="",t.digits=[0,1,2].map(()=>{const e=o.appendChild(document.createElement("span")),n=e.appendChild(document.createElement("span"));return{cell:e,roll:n,a:n.appendChild(document.createElement("span")),z:n.appendChild(document.createElement("span")),last:""}})}function At(t,o,e){const n=Math.floor(o),s=o-n>=.5?1:0,i=E(s,m.soft(u(o-n,.25,.75)),e),h=String(n).padStart(3," "),a=String(Math.min(102,n+1)).padStart(3," ");qt(t).forEach((l,c)=>{const D=h[c]+a[c];l.last!==D&&(l.last=D,l.a.textContent=h[c],l.z.textContent=a[c]);const g=(i<.5?h[c]:a[c])===" ";l.gone!==g&&(l.gone=g,l.cell.style.display=g?"none":""),l.roll.style.transform=`translate3d(0,${(-(h[c]===a[c]?0:i)*50).toFixed(2)}%,0)`})}const P=y("#boot"),Tt=P&&y(".floor",P),pt=new URLSearchParams(location.search),Dt=pt.get("at"),Vt=pt.has("s")?+pt.get("s")>=zt:!!Dt&&!Dt.startsWith("tower");if(P&&!window.READY&&!Vt){P.style.background=`linear-gradient(${$.sky.map(([s,i])=>`rgb(${i}) ${s*100}%`).join(",")})`;let t=0,o=performance.now();const e={queued:0,fetching:.08,fetched:.4,decoding:.55,upload:.75,mip:.9,draw:.95,done:1},n=s=>{const i=Math.min(.1,(s-o)/1e3);o=s;const h=V.length?V.reduce((l,c)=>l+(e[c.stage]??0),0)/V.length:0,a=window.READY?1:Math.min(.96,h*.8+(h>=1?.16:0));if(t=Math.min(a,t+Math.max((a-t)*(1-Math.exp(-i*(window.READY?14:5))),window.READY?i*1.6:0)),t<a&&h>=1&&!window.READY&&(t+=i*.002),At(Tt,Math.max(1,Math.round(1+101*t)),0),window.READY&&t>=.999){P.classList.add("gone"),setTimeout(()=>P.remove(),1200);return}requestAnimationFrame(n)};requestAnimationFrame(n)}else P?.remove();function Ft(t,o,e,n){const s=new v.Mesh(t?new v.PlaneGeometry(1,1,t,o).translate(.5,.5,0):new v.PlaneGeometry(1,1).translate(.5,.5,0),e);s.frustumCulled=!1,s.renderOrder=n,Y.add(s)}const Ct=(t,o,e)=>new v.ShaderMaterial({vertexShader:t,fragmentShader:o,uniforms:{uView:{value:new v.Vector2(1,1)},uAt:{value:new v.Vector2},uSize:{value:new v.Vector2(1,1)},...e},depthTest:!1,depthWrite:!1,transparent:!0,side:v.DoubleSide,blending:v.CustomBlending,blendSrc:v.OneFactor,blendDst:v.OneMinusSrcAlphaFactor}),at=(t,o,e,n,s)=>{t.uniforms.uView.value.set(L.w,L.h),t.uniforms.uAt.value.set(o,e),t.uniforms.uSize.value.set(n,s)};return{z:10,lead:.5,tail:6.5,group(){return V=[T.tex(x.url),T.tex(x.depth,{mips:!1}),T.tex(d.url,{alpha:!0,aniso:8}),T.tex("img/city/grain.webp",{repeat:!0})],V},ready(){const[t,o,e,n]=V;return z=Ct(Zt,Jt,{map:{value:t.tex},uDepth:{value:o.tex},uRise:{value:0},uAir:{value:0},uPeach:{value:0},uHaze:{value:Mt($.haze)}}),b=Ct(Xt,Kt,{map:{value:e.tex},uGrain:{value:n.tex},uBlur:{value:0},uSharp:{value:0},uNoise:{value:0},uAir:{value:0},uHaze:{value:Mt($.haze)},uWarm:{value:Mt($.warm)},uRow:{value:yt.slice(1).map(s=>k(s[0]))},uLit:{value:[0,0,0,0,0]},uCol:{value:w.columns}}),Ft(200,200,z,0),Ft(0,0,b,1),H.text.cue(kt,-5,zt+20,{fade:.001,y:0}),this.resize(),document.fonts.ready.then(()=>{z&&this.resize()}),H.compile(Y,bt)},resize(){f=Lt(),mt.clear()},frame(t,o){const e=p?o.s<1?0:3:o.s,{W:n,H:s,left:i,tall:h}=f,a=ft(e),l=p?0:o.mouse.x,c=p?0:u(e,.2,5.6);z.uniforms.uPeach.value=0,z.uniforms.uRise.value=s*(h?.09:.2)*Math.pow(c,1.3),z.uniforms.uAir.value=p?e?.45:0:.52*m.soft(u(e,.2,2.4)),at(z,-f.off-l*2,f.hz-(x.horizon+x.ext)*f.sp,x.w*f.sp+4,x.h*f.sp),at(b,a.tx+l*6-wt*a.t,ot(a,0),d.w*a.t,d.h*a.t);const D=R((a.t-.55)/.6);b.uniforms.uSharp.value=.55*D,b.uniforms.uNoise.value=.035+.05*D,b.uniforms.uAir.value=.2*m.soft(c);const g=p?0:(ot(ft(e-.03),a.c)-ot(ft(e+.03),a.c))/.06,nt=Math.abs(Yt(o,g)),I=Math.min(6,Math.max(0,nt-9)*.2);b.uniforms.uBlur.value=I/(a.t*d.h);const X=p&&e>0&&o.s<5?1:0,Z=p?e?1:0:m.soft(u(e,.06,.34)),st=p?0:-s*.3*m.soft(u(e,0,.4));for(const M of[N,B])A(M,"transform",`translate3d(0,${st.toFixed(2)}px,0)`),A(M,"opacity",(1-Z).toFixed(3));let U=0;const dt=b.uniforms.uLit.value;ut.forEach((M,r)=>{const[W,C,G]=yt[r],lt=p?X:m.soft(u(e,C-ct,C))*(1-m.soft(u(e,G,G+ct))),Nt=ot(a,k(W));if(U=Math.max(U,lt),A(M,"opacity",lt.toFixed(3)),r&&(dt[r-1]=p?e?1:0:m.soft(u(e,C-ct,C+.05))*(1-m.soft(u(e,G+.02,G+.2)))),p){A(M,"transform","none");return}const Ot=E(.62,1,m.out(u(e,C-ct,C+.02)));A(M,"transform",`translate3d(${i.toFixed(1)}px,${(Nt-M.numH/2).toFixed(2)}px,0)`),A(M.firstElementChild,"transform",`scale(${Ot.toFixed(4)})`);const Gt=a.tx+l*6+(w.edge[W-1]-wt)*a.t,Rt=M.firstElementChild.offsetWidth+22;A(M,"--reach",Math.max(0,Gt-i-Rt-14).toFixed(1)+"px"),A(M,"--from",Rt+"px")}),o.s>5.95&&Wt(o.s,l),q.alpha=p?o.s>6?1:0:m.soft(u(e,4.85,5.35)),q.x=a.tx;const rt=d.shaft*.44*a.t;q.half=E(E(rt,Math.min(rt,n*.24),m.soft(u(e,5,5.25))),n*1.1,m.soft(u(e,5.25,5.86)));const J=R(w.pitch*a.t/(s/9),.2,1);q.zoom=E(J,1,m.soft(u(e,5.15,5.9)));const vt=p?0:Math.abs(gt(e+.03)-gt(e-.03))/.06,O=Math.abs(o.v)*vt/60,xt=p?0:R((Math.abs(o.v)-.25)*3)*R(1-(O-.12)/.2);At(_,R(gt(e),1,102),xt);const F=p?0:m.soft(u(e,.28,.45))*R(1-U*5)*(1-m.soft(u(e,6.35,6.6))),it=R((i+f.numSize*.6-(q.x-q.half))/80+.5-(1-q.alpha)*2);A(_,"opacity",(F*Math.abs(it*2-1)).toFixed(3)),A(_,"--stone",it>.5?"1":"0"),St&&(St.dataset.tone="ink")},draw(t){t.render(Y,bt)},free(){Y.traverse(t=>{t.geometry?.dispose(),t.material?.dispose()}),Y.clear(),z=b=null}}}export{Qt as default};
