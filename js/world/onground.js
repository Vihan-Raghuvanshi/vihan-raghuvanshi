import*as s from"three";import{ease as S,seg as A}from"../core/kit.js";import{STORY as R,CHAPTERS as T,ground as E,projector as _,phoneLike as M,storyF as k,storyHeight as V}from"./earth.js";const Y=["1-delhi","2-canada","3-roosevelt","4-newyork"],N=e=>Y.map(c=>e.tex(`img/story/${c}.webp`,{aniso:8})),q=[{side:-1,turn:1.6},{side:1,turn:-1.4},{side:-1,turn:1.1},{side:1,turn:-1.8}],I="attribute vec2 aP; varying vec2 vP; void main(){ vP = aP; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",L=`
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
}`,j=`
uniform vec2 uHalf; uniform float uBlur, uOpacity;
varying vec2 vP;
void main() {
  vec2 q = abs(vP) - uHalf + uBlur * .5;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.);
  float a = (1. - smoothstep(-uBlur, uBlur * 1.6, d)) * .6 * uOpacity;
  gl_FragColor = vec4(vec3(.012, .045, .035) * a, a);
}`,G={transparent:!0,depthTest:!1,depthWrite:!1,side:s.DoubleSide,blending:s.CustomBlending,blendSrc:s.OneFactor,blendDst:s.OneMinusSrcAlphaFactor};function F(e,c){const a=new s.BufferGeometry;a.setAttribute("position",new s.BufferAttribute(new Float32Array(12),3)),a.setAttribute("aP",new s.BufferAttribute(new Float32Array(8),2)),a.setIndex([0,2,1,2,3,1]);const l=new s.Mesh(a,new s.ShaderMaterial({vertexShader:I,fragmentShader:e,uniforms:c,...G}));return l.frustumCulled=!1,l}function C(e){const c=M(e),a=k(e)/V(e),l=c?e.w*.9/a:Math.min(470,e.w*.36)/a*(e.w>1600?e.w/1600:1),i=l*.022,x=l/2+i,O=l/3+i;return T.map((r,o)=>{const d=c?0:q[o].side*e.w*.178/a,m=c?e.h*.15/a:-e.h*.025/a,g=r.at[0]+d,h=r.at[1]+m;return{x:g,y:h,hw:x,hh:O,bd:i,turn:q[o].turn*Math.PI/180,side:q[o].side,pxm:a,from:R+r.from,far:e.w/2/a+x*1.3}})}function Z(e,c){const a=new s.Scene,l=c.map(r=>{const o=F(j,{uHalf:{value:new s.Vector2},uBlur:{value:10},uOpacity:{value:1}}),d=F(L,{map:{value:r.tex},uHalf:{value:new s.Vector2},uBorder:{value:8},uOpacity:{value:1},uShade:{value:0}});return o.renderOrder=1,d.renderOrder=2,a.add(o,d),{shadow:o,card:d}});let i=C(e);function x(r,o,d,m,g,h,n,u,t){const p=r.geometry.attributes.position,b=r.geometry.attributes.aP,P=Math.cos(u),w=Math.sin(u);for(let f=0;f<4;f++){const v=(f&1?1:-1)*(h+t),y=(f<2?1:-1)*(n+t),[H,D]=E(d+v*P-y*w,m+v*w+y*P),B=o(H,D,g);if(!B)return!1;p.setXYZ(f,B[0],B[1],0),b.setXY(f,v,y)}return p.needsUpdate=b.needsUpdate=!0,!0}function O(r,o,d=1){const m=_(o),g=Math.log10(o.h),h=d*(1-S.soft(A(g,3.82,4.12)));return l.forEach((n,u)=>{const t=i[u],p=S.out(A(r,t.from-(u?.5:.05),t.from+.28)),b=p>0&&h>0&&!(M(e)&&u<3&&r>i[u+1].from+.05),P=M(e)&&u<3?S.in(A(r,i[u+1].from-.55,i[u+1].from+.05)):0,w=t.x+t.side*(1-p-P)*t.far,f=t.turn+t.side*(1-p)*.16,v=14+(1-p)*120;n.card.visible=b&&x(n.card,m,w,t.y,v,t.hw,t.hh,f,0);const y=10+v*.55,H=9+v*.28;n.shadow.visible=b&&x(n.shadow,m,w+y*.75,t.y-y,0,t.hw,t.hh,f,H*2),n.card.material.uniforms.uHalf.value.set(t.hw,t.hh),n.card.material.uniforms.uBorder.value=t.bd,n.card.material.uniforms.uOpacity.value=h,n.shadow.material.uniforms.uHalf.value.set(t.hw,t.hh),n.shadow.material.uniforms.uBlur.value=H,n.shadow.material.uniforms.uOpacity.value=h}),m}return{scene:a,update:O,resize(){i=C(e)},dispose(){for(const r of l)for(const o of[r.card,r.shadow])o.geometry.dispose(),o.material.dispose();a.clear()}}}export{Y as PRINTS,Z as createOnGround,N as printHandles};
