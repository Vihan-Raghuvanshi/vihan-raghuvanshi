import*as m from"three";import{clamp as W,ease as B,seg as Q}from"../core/kit.js";import{at as y}from"../core/trip.js";import{WALL_Z as _}from"../world/wall.js";import{PACE as T,ORDER as L,PASS_LEN as Y}from"../data/stops.js";const ee=1.4,le=.7,ce=1.5,te=9,ne=.8,P=23,E=1.4,R=1.4,$=30,z=1.1,k=9,N=(o,u,e)=>{const r=W(o/u);return e*u*(r*r*r-r*r*r*r/2)+e*Math.max(0,o-u)},U=(o,u,e)=>e*B.soft(W(o/u));let G=null;function j(){if(G)return G;const o=y("map")+ne,u=y("wallst")+ee,e=y("wallst")+te,r=u-R-o-E,f=P*(E/2+r+R/2);return G={start:o,stand:u,leave:e,total:f}}let C=null;function H(){if(C!==null)return C;const o=L.filter(t=>y(t)!==void 0);if(o.length<2)return C=!1;const u=o.filter(t=>T[t]),e={wallst:0},r={wallst:0},f=[],c=t=>y(t)+T[t].R,M=t=>y(t)+T[t].walkIn[1]+T[t].IN+(t==="wallst"?.3:.2),i=(t,n,a,s,h,d)=>f.push({t0:t,t1:n,v0:a,v1:s,p0:h,even:d}),S=(t,n)=>{const a=t.t1-t.t0,s=a?(n-t.t0)/a:0;return t.v0*(n-t.t0)+(t.v1-t.v0)*a*(t.even?s*s/2:s*s*s-s*s*s*s/2)};for(let t=0;t+1<u.length;t++){const n=u[t],a=u[t+1],s=M(n),h=c(a),d=n==="wallst"?1.1:.7,w=.9,q=o.indexOf("st23")>=0&&L.indexOf(n)<2&&L.indexOf(a)>2;if(r[a]=L.indexOf(a),q){const v=y("st23")+Y/2,g=3.2,p=.45,x=.6,V=v-p-x-s-d,O=(36-g*(x/2+p))/(d/2+V+x/2);i(s,s+d,0,O,e[n]),i(s+d,v-p-x,O,O,e[n]+O*d/2),i(v-p-x,v-p,O,g,e[n]+O*(d/2+V)),i(v-p,v+p,g,g,e[n]+36-g*p);const J=h-w-(v+p+x),D=(36-g*(p+x/2))/(x/2+J+w/2);i(v+p,v+p+x,g,D,e[n]+36+g*p),i(v+p+x,h-w,D,D,e[n]+36+g*p+(g+D)*x/2),i(h-w,h,D,0,e[n]+36+36-D*w/2,!0),e.st23=e[n]+36,r.st23=2,e[a]=e[n]+36+36}else{const I=d/2+Math.max(0,h-w-s-d)+w/2,X=36,v=X/I;i(s,s+d,0,v,e[n]),i(s+d,h-w,v,v,e[n]+v*d/2),i(h-w,h,v,0,e[n]+X-v*w/2,!0),e[a]=e[n]+X}}const l=c("wallst"),A=t=>{let n=0;for(const a of f){if(t<a.t0)return{p:n,v:0};if(t<=a.t1){const s=(t-a.t0)/(a.t1-a.t0||1);return{p:a.p0+S(a,t),v:a.v0+(a.v1-a.v0)*(a.even?s:B.soft(s))}}n=a.p0+S(a,a.t1)}return{p:n,v:0}},b=Object.keys(e).sort((t,n)=>e[t]-e[n]);return C={from:l,pos:A,where:t=>{for(let n=0;n+1<b.length;n++){const a=b[n],s=b[n+1];if(t<=e[s])return r[a]+(r[s]-r[a])*W((t-e[a])/(e[s]-e[a]))}return r[b.at(-1)]},P:e}}function K(o,u="wallst"){const e=j(),r=H();if(r&&o>r.from){const c=r.pos(o);return{x:c.p-r.P[u],v:c.v}}const f=r?r.P[u]:0;if(o<e.stand){const c=e.stand-o;return c<R?{x:-P*c*c/(2*R)-f,v:P*c/R}:{x:N(o-e.start,E,P)-e.total-f,v:U(o-e.start,E,P)}}return r||o<=e.leave?{x:0-f,v:0}:{x:N(o-e.leave,z,$),v:U(o-e.leave,z,$)}}function ve(o){const u=j(),e=H(),{x:r}=K(o);return o<=u.stand?-1+W((r+u.total)/u.total):e?e.where(r):Math.min(1,r/u.total)}const Z="varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",re=`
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
  float inside = smoothstep(uX - ${k.toFixed(1)} - soft, uX - ${k.toFixed(1)} + soft, xw) * (1.0 - smoothstep(uX + ${k.toFixed(1)} - soft, uX + ${k.toFixed(1)} + soft, xw));
  if (inside > 0.999) discard;
  vec2 uv = vec2((vW.x - uX) / 6.0, clamp((vW.y + 0.42) / 2.5, 0.004, 0.996));   // the lamps at window height
  vec3 c = mix(lamps(uv, 0.5), lamps(uv, 0.0), uSpeed);      // compact lamps when slow, long trails when fast
  c *= 1.0 + 1.8 * smoothstep(0.04, 0.2, c.r);   // the lamps only, not the dark
  gl_FragColor = vec4(c, 1.0) * (1.0 - inside);
}`,ae=`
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
}`;function fe(o,u){const e=u.tex("img/car/streaks.webp",{repeat:!0,aniso:1}),r=new m.Group,f={transparent:!0,depthWrite:!1,blending:m.CustomBlending,blendSrc:m.OneFactor,blendDst:m.OneMinusSrcAlphaFactor},c={map:{value:e.tex},uX:{value:-99},uBlur:{value:0},uSpeed:{value:0},uOpen:{value:0}},M=new m.Mesh(new m.PlaneGeometry(8,4.2),new m.ShaderMaterial({vertexShader:Z,fragmentShader:re,uniforms:c,...f}));M.position.set(0,1.2,-.09),M.frustumCulled=!1,M.renderOrder=0,r.add(M);let i=null,S=null;return{handles:[e],group:r,capture(l,A){S=new m.WebGLRenderTarget(1536,1460,{generateMipmaps:!0,minFilter:m.LinearMipmapLinearFilter,wrapS:m.RepeatWrapping,depthBuffer:!0});const b=l.u.uCols.value*l.u.uTile.value,F=b*Math.round(3.47/b),t=new m.OrthographicCamera(-F/2,F/2,3.3/2,-3.3/2,.1,20);t.position.set(0,1.65,_+6),t.updateMatrixWorld();const n=l.group.parent,a=new m.Scene,s=o.getRenderTarget();a.add(l.group),l.slide(0);const h=l.u.uOnce.value;l.u.uOnce.value=0,o.setRenderTarget(S),o.clear(),o.render(a,t),o.setRenderTarget(s),l.u.uOnce.value=h,n?.add(l.group),i=new m.Mesh(new m.PlaneGeometry(14,3.3),new m.ShaderMaterial({vertexShader:Z,fragmentShader:ae,uniforms:{map:{value:S.texture},uX:c.uX,uBlur:c.uBlur,uShow:{value:0},uW:{value:F}},...f})),i.position.set(0,1.65,_+.03),i.frustumCulled=!1,i.renderOrder=-1,r.add(i)},update(l,A,b,F){c.uX.value=l;const t=Math.min(1.6,Math.max(Math.abs(A),b*.003));if(c.uBlur.value=t,c.uSpeed.value=B.soft(W(.25+t*2)),M.visible=Math.abs(l)>1.2,i){const n=F?1:B.soft(Q(t,.004,.03));i.material.uniforms.uShow.value=n,i.visible=n>0&&Math.abs(l)<k+6}},dispose(){for(const l of[M,i])l?.geometry.dispose(),l?.material.dispose();S?.dispose(),r.clear(),i=S=null}}}function pe(o,u){const{x:e,v:r}=K(o),f=W(Math.abs(u.v)*1.4)*W(r/P*1.5);return{x:f*(.004*Math.sin(e*1.9)+.0018*Math.sin(e*4.7+1)),y:f*(.0022*Math.sin(e*3.1+2)+.001*Math.sin(e*7.3)),light:1-f*.045*Math.pow(Math.max(0,Math.sin(e*.9)),8)}}export{le as IN,ce as OUT,ee as RIDE_IN,fe as createOutside,K as run,ve as station,pe as sway};
