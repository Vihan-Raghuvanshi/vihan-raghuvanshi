import*as c from"three";import{ease as O,seg as H}from"../core/kit.js";import{STORY as k,LIFE as q,CHAPTERS as _,ground as I,projector as L,createStroke as V,phoneLike as M,storyF as Y,storyHeight as U}from"./earth.js";import D from"../data/routes.js";const j=["1-delhi","2-canada","3-roosevelt","4-newyork"],ee=a=>j.map(i=>a.tex(`img/story/${i}.webp`,{aniso:8})),F=[{side:-1,turn:1.6},{side:1,turn:-1.4},{side:-1,turn:1.1},{side:1,turn:-1.8}],G="attribute vec2 aP; varying vec2 vP; void main(){ vP = aP; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",W=`
uniform sampler2D map; uniform vec2 uHalf; uniform float uBorder, uOpacity, uShade;
varying vec2 vP;
void main() {
  vec2 q = abs(vP) - uHalf;
  float out_ = max(q.x, q.y), aa = fwidth(vP.x) * .8;
  float card = 1. - smoothstep(-aa, aa, out_);
  vec2 inner = uHalf - uBorder;
  vec2 uv = vP / inner * .5 + .5;
  vec3 photo = texture2D(map, uv).rgb;
  float ph = 1. - smoothstep(-aa, aa, max(abs(vP.x) - inner.x, abs(vP.y) - inner.y));
  // cream paper with a touch of the sunlight from the upper left
  vec3 paper = vec3(.949, .925, .871) * (1. + .025 * (-vP.x / uHalf.x + vP.y / uHalf.y));
  vec3 c = mix(paper, photo, ph);
  float a = card * uOpacity;
  gl_FragColor = vec4(c * a, a);
}`,X=`
uniform vec2 uHalf; uniform float uBlur, uOpacity;
varying vec2 vP;
void main() {
  vec2 q = abs(vP) - uHalf + uBlur * .5;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.);
  float a = (1. - smoothstep(-uBlur, uBlur * 1.6, d)) * .6 * uOpacity;
  gl_FragColor = vec4(vec3(.012, .045, .035) * a, a);
}`,z={transparent:!0,depthTest:!1,depthWrite:!1,side:c.DoubleSide,blending:c.CustomBlending,blendSrc:c.OneFactor,blendDst:c.OneMinusSrcAlphaFactor};function R(a,i){const r=new c.BufferGeometry;r.setAttribute("position",new c.BufferAttribute(new Float32Array(12),3)),r.setAttribute("aP",new c.BufferAttribute(new Float32Array(8),2)),r.setIndex([0,2,1,2,3,1]);const d=new c.Mesh(r,new c.ShaderMaterial({vertexShader:G,fragmentShader:a,uniforms:i,...z}));return d.frustumCulled=!1,d}function T(a){const i=M(a),r=Y(a)/U(a),d=i?a.w*.9/r:Math.min(470,a.w*.36)/r*(a.w>1600?a.w/1600:1),f=d*.022,p=d/2+f,S=d/3+f;return _.map((b,t)=>{const s=i?0:F[t].side*a.w*.178/r,u=i?a.h*.15/r:-a.h*.025/r,x=b.at[0]+s,v=b.at[1]+u;return{x,y:v,hw:p,hh:S,bd:f,turn:F[t].turn*Math.PI/180,side:F[t].side,pxm:r,from:k+b.from,far:a.w/2/r+p*1.3}})}function te(a,i){const r=new c.Scene,d=i.map(t=>{const s=R(X,{uHalf:{value:new c.Vector2},uBlur:{value:10},uOpacity:{value:1}}),u=R(W,{map:{value:t.tex},uHalf:{value:new c.Vector2},uBorder:{value:8},uOpacity:{value:1},uShade:{value:0}});return s.renderOrder=1,u.renderOrder=2,r.add(s,u),{shadow:s,card:u}}),f=D.map(()=>V(420,{width:3.2}));f.forEach(t=>{t.mesh.renderOrder=0,r.add(t.mesh)});let p=T(a);function S(t,s,u,x,v,w,o,n,e){const l=t.geometry.attributes.position,m=t.geometry.attributes.aP,B=Math.cos(n),P=Math.sin(n);for(let h=0;h<4;h++){const y=(h&1?1:-1)*(w+e),g=(h<2?1:-1)*(o+e),[A,C]=I(u+y*B-g*P,x+y*P+g*B),E=s(A,C,v);if(!E)return!1;l.setXYZ(h,E[0],E[1],0),m.setXY(h,y,g)}return l.needsUpdate=m.needsUpdate=!0,!0}function b(t,s){const u=L(s),x=Math.log10(s.h),v=1-O.soft(H(x,3.82,4.12));d.forEach((o,n)=>{const e=p[n],l=O.out(H(t,e.from-(n?.5:.05),e.from+.28)),m=l>0&&v>0&&!(M(a)&&n<3&&t>p[n+1].from+.05),B=M(a)&&n<3?O.in(H(t,p[n+1].from-.55,p[n+1].from+.05)):0,P=e.x+e.side*(1-l-B)*e.far,h=e.turn+e.side*(1-l)*.16,y=14+(1-l)*120;o.card.visible=m&&S(o.card,u,P,e.y,y,e.hw,e.hh,h,0);const g=10+y*.55,A=9+y*.28;o.shadow.visible=m&&S(o.shadow,u,P+g*.75,e.y-g,0,e.hw,e.hh,h,A*2),o.card.material.uniforms.uHalf.value.set(e.hw,e.hh),o.card.material.uniforms.uBorder.value=e.bd,o.card.material.uniforms.uOpacity.value=v,o.shadow.material.uniforms.uHalf.value.set(e.hw,e.hh),o.shadow.material.uniforms.uBlur.value=A,o.shadow.material.uniforms.uOpacity.value=v});const w=1-O.soft(H(x,4.45,4.95));return D.forEach((o,n)=>{if(n===0){f[0].set(o.ll.concat([o.ll[0]]).map(([l,m])=>u(l,m,2)),1,w);return}const e=O.io(H(t,q+.15+n*.09,q+.75+n*.09));e>0&&w>0?f[n].set(o.ll.map(([l,m])=>u(l,m,2)),e,w):f[n].mesh.visible=!1}),u}return{scene:r,update:b,resize(){p=T(a)},dispose(){for(const t of d)for(const s of[t.card,t.shadow])s.geometry.dispose(),s.material.dispose();f.forEach(t=>t.dispose()),r.clear()}}}export{j as PRINTS,te as createOnGround,ee as printHandles};
