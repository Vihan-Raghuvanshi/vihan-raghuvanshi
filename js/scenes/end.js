import{ease as x,seg as f,clamp as P,mix as A}from"../core/kit.js";const E={w:512,h:1792},$={url:"img/end/morning.webp",w:2400,h:1596,tipX:1200,tipY:246,ox:0,oy:0},B={url:"img/end/morning-phone.webp",w:980,h:2116,tipX:490,tipY:766,ox:710,oy:-520},J=`
uniform vec4 uCell; uniform vec2 uScreen; uniform float uSlide;
varying vec2 vP;
void main(){
  vP = uCell.xy + vec2(uv.x, 1. - uv.y) * uCell.zw + vec2(0., uSlide);   // screen pixels, y down
  gl_Position = vec4(vP.x / uScreen.x * 2. - 1., 1. - vP.y / uScreen.y * 2., 0., 1.);
}`,K=`
uniform sampler2D map, uLast; uniform vec4 uCell, uPhoto, uMorning, uEdge, uPic; uniform vec3 uGap;
uniform float uSlide, uGlide, uRoll, uDir, uHalf, uDpr, uLight, uDrift;
varying vec2 vP;
float line(float d, float w){ return w > .001 ? clamp((w - d) * uDpr + .5, 0., 1.) : 0.; }
void main(){
  float H = uCell.w, top = uCell.y, y = vP.y - uSlide;       // y: place inside the window
  float shift = uRoll * H;
  float edge = uDir > 0. ? top + H - shift : top + shift;     // where the old picture ends and the morning begins
  float fresh = uRoll <= 0. ? 0. : uRoll >= 1. ? 1. : clamp((y - edge) * uDir * uDpr + .5, 0., 1.);
  // the old photo: moves at half the window's speed while it slides in, glides inside, and rolls out
  vec2 o = vec2(vP.x, vP.y - uSlide * .5 - uGlide + uDir * shift);
  o = (o - uPhoto.xy) / uPhoto.zw;
  vec3 old = texture2D(map, vec2(o.x, 1. - o.y)).rgb * (1. + uLight * .11);
  // its sixth of the morning follows directly behind: in screen pixels, so the six join exactly
  vec2 m = vec2(vP.x, vP.y + uDir * (shift - H));
  vec2 u = (m - uMorning.xy) / uMorning.zw;
  vec2 P = u * uPic.xy + uPic.zw;                             // place in the wide picture, for the clouds
  float sky = smoothstep(760., 540., P.y) * smoothstep(70., 260., abs(P.x - 1200.)) * smoothstep(30., 170., abs(P.x - 1601.));
  u.x += uDrift * sky * 2400. / uPic.x;
  vec3 c = mix(old, texture2D(uLast, vec2(u.x, 1. - u.y)).rgb, fresh);
  // the dark joints: between the strips, and between the old picture and the new one
  float g = max(line(vP.x - uCell.x, uHalf * uEdge.x), line(uCell.x + uCell.z - vP.x, uHalf * uEdge.y));
  g = max(g, max(line(y - top, uHalf * uEdge.z), line(top + H - y, uHalf * uEdge.w)));
  if (uRoll > 0. && uRoll < 1.) g = max(g, line(abs(y - edge), uHalf));
  gl_FragColor = vec4(mix(c, uGap, g), 1.);
}`;function N(X){const{THREE:l,load:Y,view:c,look:b,text:M,calm:F,content:z,len:L}=X,D=new l.Scene,q=new l.OrthographicCamera(-1,1,1,-1,0,1),O=new l.Vector3((b.ink>>16&255)/255,(b.ink>>8&255)/255,(b.ink&255)/255).multiplyScalar(.6);let R,k,t,m=[],d=1,G=!1,S=null;const o={x:0,y:0,w:1,h:1,tx:0,ty:0};function W(){const e=c.w,r=c.h,a=c.dpr,y=n=>Math.round(n*a)/a;d=c.aspect<.8?2:1;const v=6/d;m.forEach((n,i)=>{const u=n.material.uniforms,h=i%v,p=Math.floor(i/v),w=y(h*e/v),V=y((h+1)*e/v),C=y(p*r/d),T=y((p+1)*r/d);u.uCell.value.set(w,C,V-w,T-C),u.uScreen.value.set(e,r),u.uEdge.value.set(h?1:0,h<v-1?1:0,p?1:0,p<d-1?1:0),u.uDpr.value=a;const j=Math.max((V-w)/E.w,(T-C)*1.12/E.h),I=E.w*j,_=E.h*j;u.uPhoto.value.set((w+V-I)/2,(C+T-_)/2,I,_),n.userData.dir=d===2?p?1:-1:i%2?-1:1,u.uDir.value=n.userData.dir});const s=Math.max(e/t.w,r/t.h),H=t.w*s,g=t.h*s;o.w=H,o.h=g,o.x=P(e/2-t.tipX*s,e-H,0),o.y=-P(t.tipY*s-.09*r,0,g-r),o.tx=o.x+t.tipX*s,o.ty=o.y+t.tipY*s}return{z:9,lead:0,tail:.5,group(){return t=c.aspect<.8?B:$,R=[1,2,3,4,5,6].map(e=>Y.tex(`img/end/${e}.webp`)),k=Y.tex(t.url),[...R,k]},ready(){return m=R.map(e=>{const r=new l.ShaderMaterial({vertexShader:J,fragmentShader:K,depthTest:!1,depthWrite:!1,uniforms:{map:{value:e.tex},uLast:{value:k.tex},uCell:{value:new l.Vector4},uPhoto:{value:new l.Vector4},uMorning:{value:new l.Vector4},uEdge:{value:new l.Vector4},uPic:{value:new l.Vector4(t.w,t.h,t.ox,t.oy)},uScreen:{value:new l.Vector2},uGap:{value:O},uSlide:{value:0},uGlide:{value:0},uRoll:{value:0},uDir:{value:1},uHalf:{value:1.5},uDpr:{value:1},uLight:{value:0},uDrift:{value:0}}}),a=new l.Mesh(new l.PlaneGeometry(1,1),r);return a.frustumCulled=!1,D.add(a),a}),M.cue(z.querySelector("h2"),4.12,L+1,{fade:.42,y:14}),M.cue(z.querySelector("ul"),4.38,L+1,{fade:.42,y:14}),M.cue(z.querySelector(".end-credits"),4.55,L+1,{fade:.4,y:0}),G=!1,S=e=>{e.pointerType==="mouse"&&(G=!0)},addEventListener("pointermove",S,{passive:!0}),W(),X.compile(D,q)},resize(){m.length&&W()},frame(e,r){const a=1+.03*x.io(f(e,3.5,5.5)),y=c.h,v=(r.mouse.x+1)/2*c.w,s=(r.mouse.y+1)/2*c.h,H=G&&!F&&d===1?x.soft(f(e,1.25,1.6))*(1-x.soft(f(e,2.7,2.95))):0;m.forEach((g,n)=>{const i=g.material.uniforms,u=i.uCell.value,h=g.userData.dir,p=x.io(f(e,n*.16,n*.16+.8));i.uSlide.value=h*(1-p)*u.w,i.uGlide.value=-h*u.w*.054*(2*P(e/4.1)-1),i.uRoll.value=x.io(f(e,2.8+n*.1,3.6+n*.1)),i.uHalf.value=1.5*(1-x.io(f(e,3.3,4.1)));const w=P(1.3-Math.abs(v-u.x-u.z/2)/u.z*1.6)*(s>=u.y&&s<u.y+u.w?1:0);i.uLight.value=H*w,i.uMorning.value.set(A(o.tx,o.x,a),A(o.ty,o.y,a),o.w*a,o.h*a),i.uDrift.value=.0042*(P(f(e,2.8,5.5))-.4)})},draw(e){e.render(D,q)},free(){S&&removeEventListener("pointermove",S),m.forEach(e=>{e.geometry.dispose(),e.material.dispose()}),D.clear(),m=[]}}}export{N as default};
