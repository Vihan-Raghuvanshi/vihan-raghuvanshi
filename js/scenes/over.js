import*as a from"three";import{ease as x,seg as M,mix as h,clamp as A}from"../core/kit.js";import{STORY as I,UP as K,D as o,R as Y,flight as J,basis as $,earthHandles as N,createEarth as Q}from"../world/earth.js";import{PICS as P,windowOf as X}from"../world/park.js";const e={lat:40.765964,lon:-73.983956,h:334.3,head:50.34,pitch:-14.89,f:2466.3,roll:-.75,cx:1280,cy:1001},R=Y*o,Z=.04,z=.13,ee=.7,te="varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }",oe=`
uniform sampler2D map;
uniform vec2 uView, uSize, uRoll, uPRoll;
uniform vec3 uCam, uPos, uR, uU, uF, uPR, uPU, uPF;
uniform float uHouses, uPark, uPh;
varying vec2 vU;
// how far a point lies on the inner side of an edge (pixels)
float side(vec2 p, vec2 a, vec2 b) { vec2 t = normalize(b - a); return t.x * (p.y - a.y) - t.y * (p.x - a.x); }
void main() {
  vec2 px = vec2(vU.x * uView.x, (1. - vU.y) * uView.y);
  vec2 s = vec2(px.x - uCam.y, uCam.z - px.y) / uCam.x;
  s = vec2(s.x * uRoll.x + s.y * uRoll.y, -s.x * uRoll.y + s.y * uRoll.x);
  vec3 d = uR * s.x + uU * s.y + uF;
  // the ground below this pixel, seen from where the photo was taken; the sky has no distance
  vec3 v = d.z < -1e-4 ? uPos + d * (uPos.z / -d.z) - vec3(0., 0., uPh) : d;
  float z = dot(v, uPF);
  vec2 q = vec2(dot(v, uPR), dot(v, uPU)) / max(z, 1e-3) * ${e.f};
  q = vec2(q.x * uPRoll.x - q.y * uPRoll.y, q.x * uPRoll.y + q.y * uPRoll.x);
  vec2 uv = vec2(${e.cx}. + q.x, ${e.cy}. - q.y) / uSize;
  // the park's outline in the photo's pixels: it stays a moment longer than the houses round it
  vec2 m = uv * uSize;
  float inPark = smoothstep(-25., 25., min(min(side(m, vec2(280., 537.), vec2(842., 526.)), side(m, vec2(842., 526.), vec2(1267., 651.))),
    min(side(m, vec2(1267., 651.), vec2(2560., 1084.)), side(m, vec2(425., 2002.), vec2(280., 537.)))));
  vec2 e = step(vec2(-1e-4), uv) * step(vec2(-1e-4), 1. - uv);
  float a = mix(uHouses, uPark, inPark) * e.x * e.y * step(0., z);
  // far off, the ground sinks into the haze of that day, and above it is the photo's own even sky
  vec3 n = normalize(d);
  float h = smoothstep(-.085, -.012, n.z);
  h *= h;
  vec3 air = mix(vec3(.50, .58, .64), vec3(.60, .71, .75), smoothstep(-.012, .06, n.z));
  gl_FragColor = vec4(texture2D(map, vec2(uv.x, 1. - uv.y)).rgb * a + air * h * (1. - a), a + h * (1. - a));
}`;function ae(w){const{load:V,view:n,len:j}=w;let b,k,v,m,y,U,l=null,q=0,S=!1;const t={};function B(u){const d=n.w,f=n.h,p=n.aspect<.8,c=X(n,P.north,p?1080:1280,p?1001:850,1),r=d/c.w,i=J(I,n),s=x.soft(u),g=e.h/Math.sin(-e.pitch*o),O=e.h/Math.tan(-e.pitch*o),H=[Math.sin(e.head*o)*O,Math.cos(e.head*o)*O],E=[(i.lon-e.lon)*R*Math.cos(e.lat*o),(i.lat-e.lat)*R],C=h(e.pitch,-90,x.io(u)),F=h(e.head,K,s),T=Math.exp(h(Math.log(g),Math.log(i.h),s)),D=T*Math.cos(C*o),_=T*Math.sin(-C*o),G=h(H[0],E[0],s)-Math.sin(F*o)*D,W=h(H[1],E[1],s)-Math.cos(F*o)*D;return{s:{...i,lat:e.lat+W/R,lon:e.lon+G/(R*Math.cos(e.lat*o)),h:_,head:F,pitch:C,f:Math.exp(h(Math.log(e.f*r),Math.log(i.f),s)),cx:h((e.cx-c.x)*r,d/2,s),cy:h((e.cy-c.y)*r,f/2,s)},e:G,n:W,roll:e.roll*(1-x.io(u))*o}}function L(u,d){const f=A(u/j),p=f>Z?1:0;l===null||w.calm||d.time-q>.4?l=p:l=A(l+Math.sign(p-l)*Math.min(Math.abs(p-l),d.dt/ee)),q=d.time,S=l!==p;const c=B(A((f-z)/(1-z))),r=c.s;v.set(r,{drift:0,warm:1-x.soft(M(f,.12,.8))});const i=$(r),s=$(e);t.uView.value.set(n.w,n.h),t.uCam.value.set(r.f,r.cx,r.cy),t.uPos.value.set(c.e,c.n,r.h),t.uR.value.fromArray(i.right),t.uU.value.fromArray(i.up),t.uF.value.fromArray(i.fwd),t.uPR.value.fromArray(s.right),t.uPU.value.fromArray(s.up),t.uPF.value.fromArray(s.fwd),t.uRoll.value.set(Math.cos(c.roll),Math.sin(c.roll));const g=1-M(f,z,z+.06);t.uHouses.value=(1-x.soft(M(l,0,.65)))*g,t.uPark.value=(1-x.soft(M(l,.35,1)))*g}return{z:9,lead:0,tail:-1e-4,group(){return b=V.tex(n.phone?P.north.url.replace(".webp","-p.webp"):P.north.url,{aniso:8}),k=N(V,n,["park","parkB","geo0","geo0c","geo1"]),[b,...Object.values(k)]},ready(){v=Q(n,k),Object.assign(t,{map:{value:b.tex},uView:{value:new a.Vector2},uSize:{value:new a.Vector2(P.north.w,P.north.h)},uRoll:{value:new a.Vector2},uPRoll:{value:new a.Vector2(Math.cos(e.roll*o),Math.sin(e.roll*o))},uHouses:{value:1},uPark:{value:1},uPh:{value:e.h}});for(const u of["uCam","uPos","uR","uU","uF","uPR","uPU","uPF"])t[u]={value:new a.Vector3};return m=new a.Mesh(new a.PlaneGeometry(2,2),new a.ShaderMaterial({vertexShader:te,fragmentShader:oe,uniforms:t,transparent:!0,depthTest:!1,depthWrite:!1,blending:a.CustomBlending,blendSrc:a.OneFactor,blendDst:a.OneMinusSrcAlphaFactor})),m.frustumCulled=!1,y=new a.Scene,U=new a.OrthographicCamera(-1,1,1,-1,0,1),y.add(m),Promise.all([w.compile(v.scene,v.camera),w.compile(y,U)])},frame:L,get idle(){return S},draw(u){v.draw(u),u.render(y,U)},free(){v?.dispose(),m&&(m.geometry.dispose(),m.material.dispose(),y.clear()),v=m=null,l=null,S=!1}}}export{ae as default};
