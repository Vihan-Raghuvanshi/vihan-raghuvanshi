import*as o from"three";import{seg as s,ease as w,clamp as Y,track as X,mix as U}from"../core/kit.js";import{at as xe}from"../core/trip.js";import{CITY as ue,cityCam as ge,addCityKeys as we,focalPx as ye}from"../world/city.js";import{poseR as Se,poseM as Me,mixPose as be,toMap as Ce}from"../world/car.js";import{DARK as te,premul as $,trainOffset as Ae,platform as De,LINE as N,ARRIVE as ne}from"../world/trainside.js";const T={x:10.2,y:0,z:-17},_=1.962,P=6.304,H=-2.67,y=4.723,i=.754,se=2.46,O=.109,ie=-H/(P-_),oe={x:.476,z:.077,pitch:-.3725},j={w:2400,h:3465,f:1930,cx:1200,cy:1732,pitch:-18*Math.PI/180,eye:1.6},le=[[-.6,3.6],[0,1.05],[.3,oe.z],[.55,-.55],[1,-1.7],[1.5,-2.95],[2,-4.25],[2.5,-5.45],[3,-6.4],[3.5,-6.95],[3.9,-7.1],[4.2,-7.1],[4.7,-7.13]],Ee=[[5,.18],[5.4,.64],[5.7,.91],[6,1]],Fe=[[-.6,0],[0,-.2],[.3,oe.pitch],[.9,-.41],[1.5,-.38],[2.1,-.27],[2.7,-.16],[3.2,-.07],[3.6,0],[6,0]],Pe=[[-.6,.6],[0,.55],[.3,.5],[1.2,.48],[2,.42],[3,.36],[3.9,.25],[4.7,.25],[6,.43]],ce={w:2400,h:1820},ve=[-1.55,-.95],ke=[-1.25,0],ze=[0,.42],fe=[.2,.62],me=[1440,1105];function Ue(m){const l=Y((m-.46)/1.04),R=(h,D,V,d)=>{const f=Math.min(h/m,d);return h=f*m,{x:Y(D-h/2,0,ce.w-h),y:Y(V-f/2,0,d-f),w:h,h:f}},W=R(U(740,1617,l),U(1185,998.5,l),U(800,840.5,l),1600),p=R(Math.max(U(851,2350,l),W.w*1.04),U(1185,1200,l),U(910,651,l),ce.h);return{rest:W,start:p}}const pe="varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",Te=`
uniform sampler2D uSharp, uMed, uSoft, uDepth, uAve, uAveSoft;
uniform vec4 uStart, uZoom;
uniform vec2 uH;
uniform float uM, uAlpha, uAveK, uCross, uFocus, uDark;
uniform vec3 uBlack;
varying vec2 vUv;
vec2 tex(vec2 p) { return vec2(p.x / 2400.0, 1.0 - p.y / 1820.0); }
void main() {
  vec2 s = uZoom.xy + vec2(vUv.x, 1.0 - vUv.y) * uZoom.zw, q = uStart.xy + s * uStart.zw, p = q;
  float k = 1.0;
  for (int i = 0; i < 3; i++) { p = uH + (q - uH) * (1.0 - uM * k); k = texture2D(uDepth, tex(p)).r * 1.25; }
  vec3 c = vec3(0.0);
  if (uCross > 0.0) {
    c = uFocus < 1.0 ? mix(texture2D(uSoft, tex(p)).rgb, texture2D(uMed, tex(p)).rgb, uFocus)
                     : mix(texture2D(uMed, tex(p)).rgb, texture2D(uSharp, tex(p)).rgb, uFocus - 1.0);
  }
  if (uCross < 1.0) c = mix(mix(texture2D(uAve, vUv).rgb, texture2D(uAveSoft, vUv).rgb, uAveK), c, uCross);
  c = mix(c, uBlack, uDark);
  gl_FragColor = vec4(c * uAlpha, uAlpha);
}`,Oe="uniform sampler2D map; uniform vec2 uStep; varying vec2 vUv; void main() { vec4 c = texture2D(map, vUv) * 0.2; for (int i = 1; i < 5; i++) { float w = i == 1 ? 0.17 : i == 2 ? 0.13 : i == 3 ? 0.07 : 0.03; c += (texture2D(map, vUv + uStep * float(i)) + texture2D(map, vUv - uStep * float(i))) * w; } gl_FragColor = c; }";function Re(m,l){const R=new o.Scene,W=new o.OrthographicCamera(-1,1,1,-1,0,1),p={uSharp:{value:m.sharp.tex},uMed:{value:m.med.tex},uSoft:{value:m.soft.tex},uDepth:{value:m.depth.tex},uAve:{value:null},uAveSoft:{value:null},uStart:{value:new o.Vector4},uZoom:{value:new o.Vector4(0,0,1,1)},uH:{value:new o.Vector2},uBlack:{value:new o.Vector3(...te)},uM:{value:0},uAlpha:{value:0},uAveK:{value:0},uCross:{value:1},uFocus:{value:2},uDark:{value:0}},h=new o.ShaderMaterial({vertexShader:pe,fragmentShader:Te,uniforms:p,transparent:!0,depthTest:!1,depthWrite:!1,...$}),D=new o.ShaderMaterial({vertexShader:pe,fragmentShader:Oe,uniforms:{map:{value:null},uStep:{value:new o.Vector2}},depthTest:!1,depthWrite:!1}),V=new o.PlaneGeometry(2,2),d=new o.Mesh(V,h);d.frustumCulled=!1,R.add(d);const f=new o.Vector2;let S=null,K=null,G="";const k=()=>{S?.dispose(),K?.forEach(c=>c.dispose()),S=K=null,G=""};function L(c){c.getDrawingBufferSize(f);const t=f.x+"x"+f.y;if(G===t)return;k(),S=new o.FramebufferTexture(f.x,f.y),S.minFilter=S.magFilter=o.LinearFilter,c.copyFramebufferToTexture(S);const a=E=>new o.WebGLRenderTarget(Math.max(2,Math.round(E*l.aspect)),E,{depthBuffer:!1});K=[a(Math.round(l.h/3)),a(Math.round(l.h/3)),a(Math.round(l.h/8)),a(Math.round(l.h/8))];const[x,g,v,b]=K;d.material=D;const M=(E,z,C,J)=>{D.uniforms.map.value=E,D.uniforms.uStep.value.set(C,J),c.setRenderTarget(z),c.render(R,W)};M(S,x,1/x.width,0),M(x.texture,g,0,1/g.height),M(g.texture,v,1.3/v.width,0),M(v.texture,b,0,1.3/b.height),M(b.texture,v,1/v.width,0),M(v.texture,b,0,1/b.height),c.setRenderTarget(null),d.material=h,p.uAve.value=g.texture,p.uAveSoft.value=b.texture,S.dispose(),S=null,G=t}return{set(c){const t=s(c,...ve),a=w.io(s(c,...ke)),x=w.io(s(c,...ze)),{rest:g,start:v}=Ue(l.aspect),b=v.w*(g.w/v.w)**a,M=v.w-g.w;p.uStart.value.set(v.x,v.y,v.w,v.h),p.uH.value.set((g.x*v.w-v.x*g.w)/M,(g.y*v.w-v.y*g.w)/M),p.uM.value=1-b/v.w;const E=.1**x,z=(me[0]-g.x)/g.w,C=(me[1]-g.y)/g.h;return p.uZoom.value.set(z*(1-E),C*(1-E),E,E),p.uDark.value=w.soft(s(x,.55,.97)),p.uAveK.value=s(t,.2,.42),p.uCross.value=w.soft(s(t,.42,.62)),p.uFocus.value=s(t,.62,.8)+s(t,.8,1),p.uAlpha.value=w.soft(s(t,0,.2))*(1-w.soft(s(c,...fe))),p.uAlpha.value},draw(c){p.uCross.value<1&&!c.getRenderTarget()&&L(c),c.render(R,W)},forget(){G=""},free(){k(),h.dispose(),D.dispose(),V.dispose()}}}let he=!1;function Ve(){he||(he=!0,we(m=>{const l=U(1,1.24,Y((m.aspect-.8)/.8)),R=xe("stairs"),W=X(Fe),p=X(Pe),h=X([[-.6,1],[0,1.02],[.3,l],[1.3,l],[2.2,1],[6,1]]),D=Se(m),V=Me(m),d=m.h/2/Math.tan(D.fov*Math.PI/360),f=t=>({x:N.x+t.x,y:N.y+t.eye,z:N.z+t.z-T.z,hy:.5+d*(t.c-t.eye)/(t.z*m.h),fm:d/ye(m)}),S=f(D),K=X([...le,...Ee.map(([t,a])=>[t,U(le.at(-1)[1],S.z,a)])]),G=Y((1.3-m.aspect)/(1.3-.46)),k=t=>t>-_?1.6:t>-P?1.6+(t+_)*ie:1.6-(P-_)*ie,L=t=>{let a=0;for(let x=-4;x<=4;x++)a+=k(t+x*.14);return a/9-.3*Math.exp(-(((t+y)/.8)**2))},c=[];for(let t=0;t<=60;t++){const a=t/10,x=K(a),g=.3*G*w.soft(s(a,2.6,3.9))*(1-w.soft(s(a,4.7,5.6))),v=1-.17*G*w.soft(s(a,.8,1.3))*(1-w.soft(s(a,1.9,2.5))),b=w.io(s(a,4.8,6)),M=w.io(s(a,5.1,6)),E=U(h(a)*v,S.fm,b),z=f(be(D,V,Ce(a-6)));c.push([R+a,{x:ue.tower.x+(U(T.x+oe.x*(1-.9*G)*w.io(s(a,-.5,.3))*(1-w.io(s(a,.3,1.8))),z.x,M)-ue.tower.x)*E,y:U(L(x),z.y,b),d:977+T.z+x+z.z-S.z+g,hy:U(p(a),z.hy,b),pitch:W(a),yaw:0,fm:E,sink:112}])}return c}))}const Ge=`
uniform mat4 uPhoto;
varying vec4 vPhoto;
varying vec3 vE;
varying vec2 vUv;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vPhoto = uPhoto * w;
  vE = position;
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,Ie=`
uniform sampler2D map;
uniform float uMode, uGlow, uOff, uRise;
uniform vec3 uDay;
uniform vec4 uCrop;
uniform vec3 uGain;
varying vec4 vPhoto;
varying vec3 vE;
varying vec2 vUv;
void main() {
  vec2 uv = vUv;
  if (uMode < 0.5) {
    vec2 p = vPhoto.xy / vPhoto.w * 0.5 + 0.5;
    uv = (vec2(p.x * 2400.0, (1.0 - p.y) * 3465.0) - uCrop.xy) / uCrop.zw;
    uv.y = 1.0 - uv.y;
  }
  vec4 c = texture2D(map, uv);
  // the photo's railing comes in as one walks up to it: from the street it is the open iron one
  c *= mix(1.0, uRise, smoothstep(0.2, 0.34, vE.y));
  if (c.a < 0.02) discard;
  // the two side walls of the well are seen from inside only (from the street their outside stood up as a white wedge)
  if (abs(vE.x) > 0.7539 && (vE.x < 0.0) == gl_FrontFacing) discard;
  c.rgb *= uGain;
  // cool daylight from the street: full at the signs and on the first steps, gone by the foot of the stairs
  float day = smoothstep(-2.0, 0.1, vE.y) * (1.0 - 0.6 * smoothstep(3.0, 5.0, -vE.z) * (1.0 - smoothstep(0.0, 0.5, vE.y)));
  c.rgb += uDay * day * max(c.a - c.rgb, 0.0) * (0.25 + 0.75 * c.rgb);
  // warm light of the arriving train running over walls and steps
  if (uGlow > 0.001) {
    float a = vE.z * 1.7 + abs(vE.x) * 0.6 - uOff * 1.19;
    float bands = pow(0.5 + 0.5 * sin(a), 3.0) + 0.6 * pow(0.5 + 0.5 * sin(a * 2.7 + 1.0), 5.0);
    float near = smoothstep(2.0, -6.5, vE.z) * (1.0 - smoothstep(-1.2, 0.3, vE.y));
    c.rgb += vec3(1.0, 0.68, 0.34) * bands * near * uGlow * (0.06 + 0.2 * dot(c.rgb, vec3(0.333))) * c.a;
  }
  gl_FragColor = c;
}`,ee="varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";function Ke(m){const{load:l,view:R,content:W,text:p}=m;Ve();const h=new o.Scene,D=new o.PerspectiveCamera;h.position.set(T.x,T.y,T.z);let V=!1,d={},f=null,S=0,K=0,G=null,k=null,L=null,c=[],t=[],a=[];const x=new o.PerspectiveCamera(2*Math.atan(j.h/2/j.f)*180/Math.PI,j.w/j.h,.1,100);x.position.set(T.x,T.y+j.eye,T.z),x.rotation.x=j.pitch,x.updateMatrixWorld();const g={value:new o.Matrix4().multiplyMatrices(x.projectionMatrix,x.matrixWorldInverse)},v={value:new o.Vector3(.3,.42,.55)},b={value:0},M={value:0},E={value:1};function z(e,{crop:u=[0,0,1,1],flat:n=!0,side:F=o.DoubleSide}={}){const A=new o.ShaderMaterial({vertexShader:Ge,fragmentShader:Ie,side:F,...$,transparent:!0,uniforms:{uPhoto:g,uDay:v,uRise:E,map:{value:e},uMode:{value:n?1:0},uGlow:b,uOff:M,uCrop:{value:new o.Vector4(...u)},uGain:{value:new o.Vector3(1,1,1)}}});return t.push(A),A}function C(e,u,n,F=[[0,1],[1,1],[1,0],[0,0]]){const A=new o.BufferGeometry().setFromPoints(e.map(Z=>new o.Vector3(...Z)));A.setAttribute("uv",new o.Float32BufferAttribute(F.flat(),2)),A.setIndex([0,3,1,1,3,2]);const I=new o.Mesh(A,u);return I.renderOrder=n,I.frustumCulled=!1,h.add(I),I}function J(e,u,n,F,A,I,Z,q=2.6){const r=new o.ShaderMaterial({vertexShader:ee,transparent:!0,depthWrite:!1,...$,fragmentShader:"uniform vec3 uColor; uniform float uK, uP; varying vec2 vUv; void main() { float r = clamp(1.0 - length(vUv - 0.5) * 2.0, 0.0, 1.0); gl_FragColor = vec4(uColor * pow(r, uP) * uK, 0.0); }",uniforms:{uColor:{value:new o.Vector3(...I)},uK:{value:1},uP:{value:q}}});return t.push(r),C([[e-F/2,u+A/2,n],[e+F/2,u+A/2,n],[e+F/2,u-A/2,n],[e-F/2,u-A/2,n]],r,Z)}function de(){const e=new o.ShaderMaterial({vertexShader:ee,side:o.DoubleSide,transparent:!0,depthWrite:!0,...$,fragmentShader:"uniform float uA; void main() { gl_FragColor = vec4("+te.join(",")+", 1.0) * uA; }",uniforms:{uA:{value:1}}});t.push(e);const u=-.006,n=40;C([[-n,u,-_],[n,u,-_],[n,u,14],[-n,u,14]],e,-5);for(const r of[-1,1])C([[r*i,u,-P],[r*n,u,-P],[r*n,u,-_],[r*i,u,-_]],e,-5);C([[-n,30,-y-.04],[n,30,-y-.04],[n,O,-y-.04],[-n,O,-y-.04]],e,-5);for(const r of[-1,1])C([[r*i,O,-y-.04],[r*n,O,-y-.04],[r*n,u-.02,-y-.04],[r*i,u-.02,-y-.04]],e,-5);const F=new o.ShaderMaterial({vertexShader:ee,fragmentShader:"void main() { gl_FragColor = vec4("+te.join(",")+", 1.0); }",side:o.DoubleSide});t.push(F),G=C([[-6,0,-10.22],[6,0,-10.22],[6,H,-10.22],[-6,H,-10.22]],F,-2),k=De(d.floor.tex,-1),k.position.set(N.x-T.x,N.y-T.y,N.z-T.z),k.material.transparent=F.transparent=!0,h.add(k),t.push(k.material);const A=[[-.4,0],[-_,0],[-P,H],[-P-.16,H]],I=r=>1-(-.4-r)/(P-.2),Z=z(d.steps.tex);for(let r=1;r<A.length;r++){const[B,re]=A[r-1],[Q,ae]=A[r];C([[-i,ae,Q],[i,ae,Q],[i,re,B],[-i,re,B]],Z,1,[[0,I(Q)],[1,I(Q)],[1,I(B)],[0,I(B)]])}for(const[r,B]of[[-1,d.left],[1,d.right]])C([[r*i,1.5,-P],[r*i,1.5,-.4],[r*i,H,-.4],[r*i,H,-P]],a[(r+1)/2]=z(B.tex),2,[[1,1],[0,1],[0,0],[1,0]]);const q=new o.ShaderMaterial({vertexShader:ee,fragmentShader:"uniform float uA; varying vec2 vUv; void main() { float a = uA * pow(vUv.y, 1.8); gl_FragColor = vec4(0.0, 0.0, 0.0, a); }",uniforms:{uA:{value:.55}},side:o.DoubleSide,transparent:!0,depthWrite:!1,...$});t.push(q),C([[-i,O,-y-.01],[i,O,-y-.01],[i,O-.32,-y-.01],[-i,O-.32,-y-.01]],q,2);for(const r of[-1,1])C([[r*i,O,-P],[r*i,H,-P],[r*(i-.3),H,-P],[r*(i-.3),O,-P]],q,2);C([[-i,se,-y],[i,se,-y],[i,O,-y],[-i,O,-y]],L=z(d.back.tex),3),c=[J(0,2.08,-y+.02,2.2,1.4,[.13,.11,.07],5,2.2),J(0,.36,-y+.02,1.7,.5,[.3,.27,.2],5,1.8)]}return{z:40,lead:1.8,tail:1.1,group(){const e=(u,n=!1)=>l.tex(`img/down/${u}.webp`,{alpha:n,aniso:8});return d={sharp:l.tex("img/down/entrance.webp",{aniso:8}),med:l.tex("img/down/entrance-m.webp",{mips:!1}),soft:l.tex("img/down/entrance-s.webp",{mips:!1}),depth:l.tex("img/down/entrance-d.webp",{mips:!1}),back:e("well-back"),left:e("well-left",!0),right:e("well-right",!0),steps:e("well-steps"),floor:l.tex("img/down/floor.webp",{aniso:8})},Object.values(d)},ready(){return de(),f=Re(d,R),V=!0,m.compile(h,D)},frame(e,u){if(!V)return;ge(R,u.s,D),K=e,S=f.set(e),e<ve[0]&&f.forget(),M.value=Ae(e),G.visible=e<1.62;const n=1-.85*w.soft(s(e,2,2.8));c[1].material.uniforms.uK.value=n;for(const F of a)F.uniforms.uGain.value.setScalar(1-.5*w.soft(s(e,1.45,1.95)));L.uniforms.uGain.value.setScalar(1-.55*w.soft(s(e,1.45,1.95))),k.material.uniforms.uOff.value=M.value,k.material.uniforms.uLit.value=1-s(M.value,22,40),k.material.uniforms.uDoor.value=s(e,ne.doorsFrom,ne.doorsTo),b.value=w.soft(s(e,1.6,2.2))*(1-w.soft(s(e,3.5,4.1))*.85)},draw(e){if(!V)return;const u=e.getRenderTarget()!==null;(u||K>fe[0]-.1)&&e.render(h,D),(u||S>.001)&&f.draw(e)},free(){V=!1,h.traverse(e=>e.geometry?.dispose()),t.forEach(e=>e.dispose()),t=[],c=[],h.clear(),f?.free(),f=null}}}export{T as ENTRANCE,Ke as default};
