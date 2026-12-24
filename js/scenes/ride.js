import*as m from"three";import{clamp as W,ease as L,seg as Q}from"../core/kit.js";import{at as y}from"../core/trip.js";import{WALL_Z as _}from"../world/wall.js";import{PACE as F,ORDER as T,PASS_LEN as Y}from"../data/stops.js";const tt=F.wallst.R,et=F.wallst.walkIn[1]+F.wallst.IN+.3,nt=.8,k=23,E=1.4,P=1.4,$=30,z=1.1,A=9,N=(o,u,t)=>{const a=W(o/u);return t*u*(a*a*a-a*a*a*a/2)+t*Math.max(0,o-u)},j=(o,u,t)=>t*L.soft(W(o/u));let G=null;function H(){if(G)return G;const o=y("map")+nt,u=y("wallst")+tt,t=y("wallst")+et,a=u-P-o-E,f=k*(E/2+a+P/2);return G={start:o,stand:u,leave:t,total:f}}let C=null;function U(){if(C!==null)return C;const o=T.filter(e=>y(e)!==void 0);if(o.length<2)return C=!1;const u=o.filter(e=>F[e]),t={wallst:0},a={wallst:0},f=[],c=e=>y(e)+F[e].R,M=e=>y(e)+F[e].walkIn[1]+F[e].IN+(e==="wallst"?.3:.2),l=(e,n,r,s,h,d)=>f.push({t0:e,t1:n,v0:r,v1:s,p0:h,even:d}),S=(e,n)=>{const r=e.t1-e.t0,s=r?(n-e.t0)/r:0;return e.v0*(n-e.t0)+(e.v1-e.v0)*r*(e.even?s*s/2:s*s*s-s*s*s*s/2)};for(let e=0;e+1<u.length;e++){const n=u[e],r=u[e+1],s=M(n),h=c(r),d=n==="wallst"?1.1:.7,w=.9,q=o.indexOf("st23")>=0&&T.indexOf(n)<2&&T.indexOf(r)>2;if(a[r]=T.indexOf(r),q){const v=y("st23")+Y/2,g=3.2,p=.45,x=.6,V=v-p-x-s-d,O=(36-g*(x/2+p))/(d/2+V+x/2);l(s,s+d,0,O,t[n]),l(s+d,v-p-x,O,O,t[n]+O*d/2),l(v-p-x,v-p,O,g,t[n]+O*(d/2+V)),l(v-p,v+p,g,g,t[n]+36-g*p);const J=h-w-(v+p+x),R=(36-g*(p+x/2))/(x/2+J+w/2);l(v+p,v+p+x,g,R,t[n]+36+g*p),l(v+p+x,h-w,R,R,t[n]+36+g*p+(g+R)*x/2),l(h-w,h,R,0,t[n]+36+36-R*w/2,!0),t.st23=t[n]+36,a.st23=2,t[r]=t[n]+36+36}else{const I=d/2+Math.max(0,h-w-s-d)+w/2,B=36,v=B/I;l(s,s+d,0,v,t[n]),l(s+d,h-w,v,v,t[n]+v*d/2),l(h-w,h,v,0,t[n]+B-v*w/2,!0),t[r]=t[n]+B}}const i=c("wallst"),X=e=>{let n=0;for(const r of f){if(e<r.t0)return{p:n,v:0};if(e<=r.t1){const s=(e-r.t0)/(r.t1-r.t0||1);return{p:r.p0+S(r,e),v:r.v0+(r.v1-r.v0)*(r.even?s:L.soft(s))}}n=r.p0+S(r,r.t1)}return{p:n,v:0}},b=Object.keys(t).sort((e,n)=>t[e]-t[n]);return C={from:i,pos:X,where:e=>{for(let n=0;n+1<b.length;n++){const r=b[n],s=b[n+1];if(e<=t[s])return a[r]+(a[s]-a[r])*W((e-t[r])/(t[s]-t[r]))}return a[b.at(-1)]},P:t}}function K(o,u="wallst"){const t=H(),a=U();if(a&&o>a.from){const c=a.pos(o);return{x:c.p-a.P[u],v:c.v}}const f=a?a.P[u]:0;if(o<t.stand){const c=t.stand-o;return c<P?{x:-k*c*c/(2*P)-f,v:k*c/P}:{x:N(o-t.start,E,k)-t.total-f,v:j(o-t.start,E,k)}}return a||o<=t.leave?{x:0-f,v:0}:{x:N(o-t.leave,z,$),v:j(o-t.leave,z,$)}}function it(o){const u=H(),t=U(),{x:a}=K(o);return o<=u.stand?-1+W((a+u.total)/u.total):t?t.where(a):Math.min(1,a/u.total)}const Z="varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",at=`
uniform sampler2D map;
uniform float uX, uBlur, uSpeed, uOpen;
varying vec3 vW;
vec3 lamps(vec2 uv, float half_) {
  vec2 p = vec2(uv.x, uv.y * 0.5 + half_);
  vec3 c = vec3(0.0);
  float len = uBlur / 6.0;
  for (int i = 0; i < 8; i++) c += textureGrad(map, p + vec2(len * (float(i) / 7.0 - 0.5), 0.0), vec2(max(dFdx(uv.x), len / 7.0), 0.0), vec2(0.0, dFdy(uv.y) * 0.5)).rgb;
  return c / 8.0;
}
void main() {
  // where the line of sight meets the station wall: that decides if it is station or still tunnel
  float k = (cameraPosition.z - ${_.toFixed(3)}) / max(cameraPosition.z - vW.z, 0.05);
  float xw = cameraPosition.x + (vW.x - cameraPosition.x) * k;
  float soft = 0.06 + uBlur * 2.0;
  float inside = smoothstep(uX - ${A.toFixed(1)} - soft, uX - ${A.toFixed(1)} + soft, xw) * (1.0 - smoothstep(uX + ${A.toFixed(1)} - soft, uX + ${A.toFixed(1)} + soft, xw));
  if (inside > 0.999) discard;
  vec2 uv = vec2((vW.x - uX) / 6.0, clamp((vW.y + 0.42) / 2.5, 0.004, 0.996));   // the lamps at window height
  vec3 c = mix(lamps(uv, 0.5), lamps(uv, 0.0), uSpeed);      // compact lamps when slow, long trails when fast
  c *= 1.0 + 1.8 * smoothstep(0.04, 0.2, c.r);   // the lamps only, not the dark
  gl_FragColor = vec4(c, 1.0) * (1.0 - inside);
}`,rt=`
uniform sampler2D map;
uniform float uX, uBlur, uShow, uW;
varying vec3 vW;
void main() {
  float W = uW;
  vec2 uv = vec2((vW.x - uX) / W + 0.5, vW.y / 3.3);
  float len = uBlur / W;
  vec2 gx = vec2(max(abs(dFdx(uv.x)), len / 23.0), 0.0), gy = vec2(0.0, dFdy(uv.y));
  vec3 c = vec3(0.0);
  float sum = 0.0;
  // weighted like a bell: an even blur would print a letter twice
  for (int i = 0; i < 24; i++) { float t = float(i) / 11.5 - 1.0, w = exp(-4.0 * t * t); c += w * textureGrad(map, uv + vec2(len * t * 0.5, 0.0), gx, gy).rgb; sum += w; }
  gl_FragColor = vec4(c / sum, 1.0) * uShow;
}`;function ct(o,u){const t=u.tex("img/car/streaks.webp",{repeat:!0,aniso:1}),a=new m.Group,f={transparent:!0,depthWrite:!1,blending:m.CustomBlending,blendSrc:m.OneFactor,blendDst:m.OneMinusSrcAlphaFactor},c={map:{value:t.tex},uX:{value:-99},uBlur:{value:0},uSpeed:{value:0},uOpen:{value:0}},M=new m.Mesh(new m.PlaneGeometry(8,4.2),new m.ShaderMaterial({vertexShader:Z,fragmentShader:at,uniforms:c,...f}));M.position.set(0,1.2,-.09),M.frustumCulled=!1,M.renderOrder=0,a.add(M);let l=null,S=null;return{handles:[t],group:a,capture(i,X){S=new m.WebGLRenderTarget(1536,1460,{generateMipmaps:!0,minFilter:m.LinearMipmapLinearFilter,wrapS:m.RepeatWrapping,depthBuffer:!0});const b=i.u.uCols.value*i.u.uTile.value,D=b*Math.round(3.47/b),e=new m.OrthographicCamera(-D/2,D/2,3.3/2,-3.3/2,.1,20);e.position.set(0,1.65,_+6),e.updateMatrixWorld();const n=i.group.parent,r=new m.Scene,s=o.getRenderTarget();r.add(i.group),i.slide(0);const h=i.u.uOnce.value;i.u.uOnce.value=0,o.setRenderTarget(S),o.clear(),o.render(r,e),o.setRenderTarget(s),i.u.uOnce.value=h,n?.add(i.group),l=new m.Mesh(new m.PlaneGeometry(14,3.3),new m.ShaderMaterial({vertexShader:Z,fragmentShader:rt,uniforms:{map:{value:S.texture},uX:c.uX,uBlur:c.uBlur,uShow:{value:0},uW:{value:D}},...f})),l.position.set(0,1.65,_+.03),l.frustumCulled=!1,l.renderOrder=-1,a.add(l)},update(i,X,b,D){c.uX.value=i;const e=Math.min(1.6,Math.max(Math.abs(X),b*.003));if(c.uBlur.value=e,c.uSpeed.value=L.soft(W(.25+e*2)),M.visible=Math.abs(i)>1.2,l){const n=D?1:L.soft(Q(e,.004,.03));l.material.uniforms.uShow.value=n,l.visible=n>0&&Math.abs(i)<A+6}},dispose(){for(const i of[M,l])i?.geometry.dispose(),i?.material.dispose();S?.dispose(),a.clear(),l=S=null}}}function vt(o,u){const{x:t,v:a}=K(o),f=W(Math.abs(u.v)*1.4)*W(a/k*1.5);return{x:f*(.004*Math.sin(t*1.9)+.0018*Math.sin(t*4.7+1)),y:f*(.0022*Math.sin(t*3.1+2)+.001*Math.sin(t*7.3)),light:1-f*.045*Math.pow(Math.max(0,Math.sin(t*.9)),8)}}export{ct as createOutside,K as run,it as station,vt as sway};
