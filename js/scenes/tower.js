import*as r from"three";import{seg as L,ease as Y,clamp as y,mix as re,shutter as De}from"../core/kit.js";import{CITY as f,cityCam as Se,cityPose as C,shiftLens as Ce}from"../world/city.js";import{counterSpot as se}from"../world/facade.js";const ie=[.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.171,.172,.172,.173,.173,.173,.174,.174,.175,.175,.176,.176,.176,.177,.177,.178,.178,.179,.18,.18,.181,.181,.182,.182,.183,.183,.184,.184,.184,.185,.185,.186,.186,.187,.187,.188,.189,.199,.213,.214,.214,.215,.215,.215,.216,.216,.218,.218,.231,.276,.277,.278,.278,.294,.299,.3,.351,.349,.367,.367,.398,.412,.41,.408,.411,.43,.434,.435,.436,.436,.436,.446],i=f.card,v=f.plate,m={w:i.w*i.metre,h:i.h*i.metre,left:f.tower.x-(i.axis-i.x)*i.metre,top:i.tipH-(i.y-i.tipRow)*i.metre},Ee=`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,Ue=`
uniform sampler2D map, uGrain;
uniform float uBlur, uSharp, uNoise;
varying vec2 vUv;
void main() {
  vec2 t = vec2(${(1/i.w).toFixed(7)}, ${(1/i.h).toFixed(7)});
  vec4 c = texture2D(map, vUv);
  if (uSharp > 0.0) {
    vec4 n = 0.25 * (texture2D(map, vUv + vec2(t.x, 0.0)) + texture2D(map, vUv - vec2(t.x, 0.0)) + texture2D(map, vUv + vec2(0.0, t.y)) + texture2D(map, vUv - vec2(0.0, t.y)));
    c.rgb = clamp(c.rgb + (c.rgb - n.rgb) * uSharp, 0.0, c.a);
  }
  if (uBlur > 0.0) {
    // 16 samples, each pixel starting somewhere else within one step: a smear, never separate copies of an edge
    float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    vec4 sum = vec4(0.0);
    for (int i = 0; i < 16; i++) sum += texture2D(map, vUv + vec2(0.0, uBlur * ((float(i) + jitter) / 8.0 - 1.0)));
    c = mix(c, sum / 16.0, smoothstep(t.y, t.y * 4.0, uBlur));
  }
  c.rgb += (texture2D(uGrain, vUv * vec2(${(i.w/256*1.3).toFixed(4)}, ${(i.h/256*1.3).toFixed(4)})).r - 0.5) * uNoise * c.a;
  gl_FragColor = c;
}`,Ae=`
uniform sampler2D uDepth;
uniform vec2 uView, uAt;
uniform float uScale, uRise;
varying vec2 vUv;
varying float vY;
void main() {
  vUv = vec2(position.x, 1.0 - min(position.y, 2.0 - position.y));
  vec2 px = uAt + (position.xy * vec2(${v.w}.0, ${v.h}.0) - vec2(${v.towerX}.0, ${v.horizon}.0)) * uScale;
  px.y -= uRise * textureLod(uDepth, vUv, 0.0).r;
  vY = px.y;
  gl_Position = vec4(px.x / uView.x * 2.0 - 1.0, 1.0 - px.y / uView.y * 2.0, 0.0, 1.0);
}`,$e=`
uniform sampler2D map, uDepth;
uniform float uFront, uLine;
varying vec2 vUv;
varying float vY;
void main() {
  float a = 1.0;
  if (uFront > 0.5) {
    // nearer than the tower, below the horizon, and only at its foot (close to the tower nothing stands in front of it)
    a = smoothstep(0.15, 0.19, texture2D(uDepth, vUv).g) * smoothstep(0.0, 0.012, ${(1-v.horizon/v.h).toFixed(5)} - vUv.y);
    a *= smoothstep(uLine - 24.0, uLine + 24.0, vY);
    if (a <= 0.0) discard;
  }
  gl_FragColor = vec4(texture2D(map, vUv).rgb * a, a);
}`;function Re(E){const{load:B,view:l,calm:T,content:P,len:Q}=E,V=new r.Scene,W=new r.Scene,G=new r.Scene,U=new r.PerspectiveCamera,H=new r.OrthographicCamera(-1,1,1,-1,0,1),ce={},j={},le={},ue={};let M=[],b,N,A,F;const u=(e,o=document)=>o.querySelector(e),me=u(".tower-words",P),de=u(".headline",P),pe=u(".ride",P),O=u(".floor",P),he=O.insertBefore(document.createElement("em"),O.firstChild),Z=u("#top"),q={},k=(e,o,a)=>{const n=e.className+e.tagName+o;q[n]!==a&&(q[n]=a,e.style[o]=a)};function fe(e,o){const a=y(o.y/f.floorH,1,f.floors),n=Math.min(101,Math.floor(a)-1),s=re(ie[n],ie[Math.min(101,n+1)],a-Math.floor(a)),t=l.w/2+o.f*(m.left+s*m.w-o.x)/o.d,c=t-e.numWidth-12,p=y(Math.min(l.w*.028,c),8,44);return{x:Math.max(t,e.numWidth+p+6),y:o.hy*l.h,gap:p}}function ee(e){if(e.digits)return e.digits;const o=u("b",e);return o.textContent="",e.digits=[0,1,2].map(()=>{const a=o.appendChild(document.createElement("span")),n=a.appendChild(document.createElement("span"));return{roll:n,a:n.appendChild(document.createElement("span")),z:n.appendChild(document.createElement("span")),last:""}})}const I=e=>{ee(e),e.numWidth=u("b",e).offsetWidth};function te(e,o,a,n,s){const t=fe(e,o);e.style.transform=`translate3d(${t.x.toFixed(2)}px,${t.y.toFixed(2)}px,0) scale(${(1-s*.65).toFixed(4)})`,e.style.opacity=(1-s).toFixed(3),e.style.visibility=s<.999?"visible":"hidden";const c=t.gap.toFixed(1);se.x=t.x-t.gap-e.numWidth/2,se.y=t.y+10;const p=u("i",e);p.style.width=c+"px",u("b",e).style.right=u(".floor-tag",e).style.right=c+"px";const h=u("em",e);h&&(h.style.right=c+"px");const w=Math.floor(a),$=a-w>=.5?1:0,D=re($,Y.soft(L(a-w,.25,.75)),n),R=String(w).padStart(3," "),S=String(Math.min(f.floors,w+1)).padStart(3," ");ee(e).forEach((g,d)=>{const z=R[d]+S[d];g.last!==z&&(g.last=z,g.a.textContent=R[d],g.z.textContent=S[d]);const _=R[d]===S[d]?0:D;g.roll.style.transform=`translate3d(0,${(-_*100/2).toFixed(2)}%,0)`})}const x=u("#boot"),X=x&&u(".floor",x),J=new URLSearchParams(location.search),oe=J.get("at"),ve=J.has("s")?+J.get("s")>=Q:!!oe&&!oe.startsWith("tower");if(x&&!window.READY&&!ve){let e=0,o=performance.now();const a={queued:0,fetching:.08,fetched:.4,decoding:.55,upload:.75,mip:.9,draw:.95,done:1},n=()=>{I(X);const t=C(l,window.trip?.s??0,j);x.style.setProperty("--hy",(t.hy*100).toFixed(2)+"%")};n(),addEventListener("resize",n),document.fonts.ready.then(n);const s=t=>{const c=Math.min(.1,(t-o)/1e3);o=t;const p=M.length?M.reduce((w,$)=>w+(a[$.stage]??0),0)/M.length:0,h=window.READY?1:Math.min(.96,p*.8+(p>=1?.16:0));if(e=Math.min(h,e+Math.max((h-e)*(1-Math.exp(-c*(window.READY?14:5))),window.READY?c*1.6:0)),e<h&&p>=1&&!window.READY&&(e+=c*.002),te(X,C(l,0,j),Math.max(1,Math.round(1+101*e)),0,0),window.READY&&e>=.999){x.classList.add("gone"),removeEventListener("resize",n),setTimeout(()=>x.remove(),1200);return}requestAnimationFrame(s)};requestAnimationFrame(s)}else x?.remove();return{z:10,lead:.5,tail:6.5,group(){return M=[B.tex("img/city/plate.webp"),B.tex("img/city/plate-depth.webp",{mips:!1}),B.tex("img/city/tower.webp",{alpha:!0,aniso:8}),B.tex("img/city/grain.webp",{repeat:!0})],M},ready(){const[e,o,a,n]=M;b=new r.ShaderMaterial({vertexShader:Ae,fragmentShader:$e,depthTest:!1,depthWrite:!1,side:r.DoubleSide,uniforms:{map:{value:e.tex},uDepth:{value:o.tex},uView:{value:new r.Vector2(1,1)},uAt:{value:new r.Vector2},uScale:{value:1},uRise:{value:0},uFront:{value:0},uLine:{value:1e5}},blending:r.CustomBlending,blendSrc:r.OneFactor,blendDst:r.OneMinusSrcAlphaFactor,transparent:!0}),N=b.clone(),N.uniforms={...b.uniforms,uFront:{value:1}};const s=new r.PlaneGeometry(1,1.25,600,580).translate(.5,.625,0),t=new r.Mesh(s,b);t.frustumCulled=!1,W.add(t);const c=new r.Mesh(s,N);return c.frustumCulled=!1,G.add(c),F=new r.ShaderMaterial({vertexShader:Ee,fragmentShader:Ue,transparent:!0,depthWrite:!1,blending:r.CustomBlending,blendSrc:r.OneFactor,blendDst:r.OneMinusSrcAlphaFactor,uniforms:{map:{value:a.tex},uGrain:{value:n.tex},uBlur:{value:0},uSharp:{value:0},uNoise:{value:0}}}),A=new r.Mesh(new r.PlaneGeometry(m.w,m.h),F),A.position.set(m.left+m.w/2,m.top-m.h/2,f.tower.z),V.add(A),E.text.cue(me,-5,Q+20,{fade:.001,y:0}),this.resize(),Promise.all([E.compile(W,H),E.compile(G,H),E.compile(V,U)])},resize(){I(O),X?.isConnected&&I(X);for(const e in q)delete q[e]},frame(e,o){const a=o.s,n=l.w,s=l.h,t=C(l,a,ce);Se(l,a,U);const c=T?0:o.mouse.x,p=T?0:o.mouse.y;Ce(U,l,t.f,t.hy+p*.002),U.position.x+=c*6*t.d/t.f;const h=Math.max(s*79e-5,n/v.w*1.07),$=t.u*n-v.towerX*h-c*2,D=50,R=-D*Math.log(1+Math.exp(Math.min(30,-$/D)))-12,S=n-v.w*h,g=S+D*Math.log(1+Math.exp(Math.min(30,(R-S)/D))),d=b.uniforms;d.uView.value.set(n,s),d.uAt.value.set(g+v.towerX*h,(t.hy+p*.001)*s),d.uScale.value=h,d.uRise.value=s*.27*Math.pow(y((373-t.y)/372),1.7);const z=y((t.f/t.d*i.metre-.55)/.6);F.uniforms.uSharp.value=.55*z,F.uniforms.uNoise.value=.035+.05*z;const _=(C(l,a-.03,le).y-C(l,a+.03,ue).y)/.06,xe=Math.abs(De(o,_))*t.f/t.d,we=Math.min(6,Math.max(0,xe-9)*.2);F.uniforms.uBlur.value=we*t.d/t.f/m.h,A.position.y=m.top-m.h/2-t.sink,d.uLine.value=t.hy*s-t.f*(m.top-m.h+90-t.sink-t.y)/t.d,C(l,0,j);const K=Math.max(0,e),ne=-s*1.05*K*K/(K+.2),ge=ne>-s*.5;for(const ae of[de,pe])k(ae,"transform",`translate3d(0,${ne.toFixed(2)}px,0)`),k(ae,"visibility",ge?"visible":"hidden");const ye=y(t.y/f.floorH,1,f.floors),Me=Math.abs(o.v)*_/f.floorH/60,be=T?0:y((Math.abs(o.v)-.25)*3)*y(1-(Me-.12)/.2);te(O,t,ye,be,Y.soft(L(e,6.55,7.05)));const Fe=Y.soft(L(e,5.05,5.4))*(1-Y.soft(L(e,6.1,6.45)));k(he,"opacity",((.15+.85*Y.soft(L(e,3,4.6)))*(1-Fe)).toFixed(3)),Z&&(Z.dataset.tone="ink")},draw(e){e.render(W,H),e.clearDepth(),e.render(V,U),e.clearDepth(),e.render(G,H)},free(){for(const e of[W,V,G])e.traverse(o=>{o.geometry?.dispose(),o.material?.dispose()}),e.clear();b=N=A=F=null}}}export{Re as default};
