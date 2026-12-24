import{ease as w,seg as c,mix as Q}from"../core/kit.js";import{LANDING as f}from"../data/landing.js";import{at as ye}from"../core/trip.js";const pe={x:1228,horizon:1032},p={left:640,w:330,h:1855,mast:805,tip:14,floor0:945,pitch:18.2,crown:750},de={wide:[.42,.46,.66,.4,.48,.15],tall:[.5,.46,.66,.5,.46,.2]},ge=`
uniform vec4 uCell; uniform vec2 uScreen; uniform float uSlide, uAxis;
varying vec2 vP;
void main(){
  vP = uCell.xy + vec2(uv.x, 1. - uv.y) * uCell.zw + (uAxis > .5 ? vec2(uSlide, 0.) : vec2(0., uSlide));   // screen pixels, y down
  gl_Position = vec4(vP.x / uScreen.x * 2. - 1., 1. - vP.y / uScreen.y * 2., 0., 1.);
}`,Se=`
uniform sampler2D map, uNight, uTower, uDark; uniform vec4 uCell, uPhoto, uEdge, uBg, uTow, uFloor; uniform vec3 uSpark;
uniform float uSlide, uGlide, uRoll, uDir, uHalf, uDpr, uAxis, uShade, uFrom, uCrown, uVeil;
uniform vec2 uView;
varying vec2 vP;
float line(float d, float w){ return w > .001 ? clamp((w - d) * uDpr + .5, 0., 1.) : 0.; }
// the night picture at a place of the window; floors below uFloor.x are lit, the crown when uCrown says so
vec3 night(vec2 m){
  vec2 b = (m - uBg.xy) / uBg.zw;
  vec3 c = texture2D(uNight, vec2(b.x, 1. - b.y)).rgb;
  vec2 q = (m - uTow.xy) / uTow.zw;
  // (read everywhere, not inside an "if": there the card would pick the wrong mip level along the picture's edge)
  float in_ = step(0., q.x) * step(q.x, 1.) * step(0., q.y) * step(q.y, 1.);
  vec4 lit = texture2D(uTower, vec2(q.x, 1. - q.y)) * in_, off = texture2D(uDark, vec2(q.x, 1. - q.y)) * in_;
  float floorY = (floor((m.y - uFloor.y) / uFloor.z) + .5) * uFloor.z + uFloor.y;
  float on = m.y > uFloor.w ? clamp((floorY - uFloor.x) / uFloor.z, 0., 1.) : uCrown;
  c = c * (1. - lit.a) + mix(off.rgb, lit.rgb, on);           // the pictures arrive premultiplied
  // on a wide window the city under the words steps back a little, from the left edge, with no edge of its own
  c *= 1. - uVeil * smoothstep(.66, .12, m.x / uView.x) * smoothstep(.34, .62, m.y / uView.y);
  float d = length(m - uSpark.xy);
  return c + vec3(1., .86, .62) * (exp(-d * d / 60.) + .3 * exp(-d * d / 900.)) * uSpark.z;
}
void main(){
  // p, cell: along the strips' own direction of travel (y), and across it (x)
  vec2 p = uAxis > .5 ? vP.yx : vP;
  vec4 cell = uAxis > .5 ? uCell.yxwz : uCell;
  float H = cell.w, top = cell.y, y = p.y - uSlide;
  float shift = uRoll * H;
  float edge = uDir > 0. ? top + H - shift : top + shift;     // where the old picture ends and the night begins
  float fresh = uRoll <= 0. ? 0. : uRoll >= 1. ? 1. : clamp((y - edge) * uDir * uDpr + .5, 0., 1.);
  // the old picture: moves at half the window's speed while it slides in, glides a little, and rolls out
  vec2 o = vec2(p.x, p.y - uSlide * .5 - uGlide + uDir * shift);
  o = uAxis > .5 ? o.yx : o;
  vec2 q = (o - uPhoto.xy) / uPhoto.zw;
  vec3 old = texture2D(map, vec2(q.x, 1. - q.y)).rgb;
  float v = ((uAxis > .5 ? vP.y - uCell.y : y - top + uDir * shift) / uCell.w);
  old = mix(old, vec3(.035, .05, .1), uShade * smoothstep(uFrom, uFrom + .24, v));
  // one soft shade along the window's top, so the two words in the corners read on any picture
  old = mix(old, vec3(.035, .05, .1), .56 * (1. - smoothstep(.02, .14, vP.y / uView.y)));
  // its part of the night follows directly behind, in window pixels, so the six join exactly
  vec2 m = vec2(p.x, p.y + uDir * (shift - H));
  vec3 c = mix(old, night(uAxis > .5 ? m.yx : m), fresh);
  if (uRoll >= 1.) c = night(vP);
  // the dark joints: between the strips, and between the old picture and the new one
  float g = max(line(p.x - cell.x, uHalf * uEdge.x), line(cell.x + cell.z - p.x, uHalf * uEdge.y));
  g = max(g, max(line(y - top, uHalf * uEdge.z), line(top + H - y, uHalf * uEdge.w)));
  if (uRoll > 0. && uRoll < 1.) g = max(g, line(abs(y - edge), uHalf));
  gl_FragColor = vec4(mix(c, vec3(.04, .055, .11), g), 1.);
}`;function be(U){const{THREE:d,load:H,view:k,text:b,calm:he,content:N,len:F}=U,E=new d.Scene,Z=new d.OrthographicCamera(-1,1,1,-1,0,1),x=e=>N.querySelector(e),ee=[...N.querySelectorAll(".end-caps li")],v=x(".end-name"),q=x(".end-say"),te=()=>k.aspect<.8;let C,B,W,_,y=[],o=!1,n=null,j=0,L=null;const D=()=>({value:new d.Vector4});function fe(e){v.style.fontSize="100px";const t=Math.max(...[...v.children].map(l=>l.offsetWidth));t&&(v.style.fontSize=(100*e/t).toFixed(2)+"px")}function O(){const e=k.w,t=k.h,l=k.dpr,g=s=>Math.round(s*l)/l,u=e/t<.8,h=u?f.tall:f.wide,M=Math.min(e/1536,t/799),P=Math.min(1,t/844);N.classList.toggle("tall",u);const z=u?[Math.max(19,20*P),Math.max(19,21*P),19,16]:[Math.max(19,29*M),Math.max(21,33*M),Math.max(18,24*M),Math.max(15,16*M)],i=u?Math.max(20,e*.058):Math.max(32,e*.055),A=t*(u?.115:.125),m=u?Math.max(h.scale*t/844,e/f.plate.w):Math.max(e*h.scaleW,t/h.scaleH),V=u?Math.min(Math.max(0,f.landmark*m-e*.5),f.plate.w*m-e):Math.max(0,f.landmark*m-e*.865);fe(u?e-2*i:Math.min(e*.47,t*.98)),v.style.left=i+"px",v.style.top=A+"px";const T=A+v.offsetHeight;q.style.left=i+(u?0:4)+"px",q.style.top=T+t*(u?.025:.028)+"px",q.style.width=(u?Math.max(232,e*.58):Math.max(e*.4,420))+"px",["--role","--line","--link","--quiet"].forEach((s,a)=>q.style.setProperty(s,z[a]+"px")),q.style.setProperty("--air",Math.max(8,t*.028)+"px");const R=u?T+t*h.tip:t*h.tip,ae=t*h.horizon,re=e*h.towerX,S=(ae-R)/(f.plate.horizon-f.tower.tip)*1.168,G=m*1.088;n={bg:[f.landmark*m-V-pe.x*G,ae-(pe.horizon+400)*G,2e3*G,1900*G],tow:[re-(p.mast-p.left)*S,R-p.tip*S,p.w*S,p.h*S],tx:re,floor0:R+(p.floor0-p.tip)*S,pitch:p.pitch*S,crown:R+(p.crown-p.tip)*S},y.forEach((s,a)=>{const r=s.material.uniforms,I=s.userData.pic.h,$=s.userData.pic.w,Y=o?0:g(a*e/6),ue=o?e:g((a+1)*e/6),X=o?g(a*t/6):0,ie=o?g((a+1)*t/6):t,J=ue-Y,K=ie-X;r.uCell.value.set(Y,X,J,K),r.uScreen.value.set(e,t),r.uView.value.set(e,t),r.uEdge.value.set(!o&&a?1:0,!o&&a<5?1:0,o&&a?1:0,o&&a<5?1:0),o&&r.uEdge.value.set(a?1:0,a<5?1:0,0,0),r.uDpr.value=l;const ne=o?Math.max(J*1.05/$,K/I):Math.max(J/$,K*1.06/I),se=$*ne,ce=I*ne,xe=(Y+ue-se)/2,ve=(X+ie-ce)/2;r.uPhoto.value.set(xe,ve,se,ce),r.uShade.value=(o?de.tall:de.wide)[a],r.uFrom.value=o?.42:.62,r.uBg.value.set(...n.bg),r.uTow.value.set(...n.tow),s.userData.dir=a%2?-1:1,r.uDir.value=s.userData.dir}),ee.forEach((s,a)=>{const r=s.style;o?Object.assign(r,{left:"20px",width:e-40+"px",top:"",bottom:t-(a+1)*t/6+9+"px",fontSize:"19px"}):Object.assign(r,{left:a*e/6+8+"px",width:e/6-16+"px",top:t*(t<500?.72:.815)+"px",bottom:"",fontSize:Math.max(15,Math.min(25,e*.0156))+"px"})})}const me=ye("end");function oe(e){if(e===L)return;L=e;const t=document.querySelector("#top"),l=t.querySelector("a");t.toggleAttribute("data-end",e),l.textContent=e?"Take the express":"In a hurry? Take the express"}const le=()=>{oe((window.trip?.s??0)-me>=4.15),j=requestAnimationFrame(le)};function we(){window.trip.go(0);const e=document.querySelector('[data-scene="tower"] h1'),t=performance.now()+15e3,l=()=>{window.trip.s<.05&&e.checkVisibility?.({visibilityProperty:!0})!==!1&&!e.closest("[inert]")?(e.tabIndex=-1,e.focus({preventScroll:!0})):performance.now()<t&&requestAnimationFrame(l)};requestAnimationFrame(l)}return x(".end-again").addEventListener("click",we),{z:9,lead:0,tail:.5,get stale(){return!!C&&o!==te()},group(){return o=te(),C=[1,2,3,4,5,6].map(e=>H.tex(`img/end/${o?"b":"s"}${e}.webp`)),B=H.tex("img/end/night.webp"),W=H.tex("img/end/tower.webp",{alpha:!0}),_=H.tex("img/end/tower-dark.webp",{alpha:!0}),[...C,B,W,_]},ready(){return y=C.map(e=>{const t=new d.ShaderMaterial({vertexShader:ge,fragmentShader:Se,depthTest:!1,depthWrite:!1,uniforms:{map:{value:e.tex},uNight:{value:B.tex},uTower:{value:W.tex},uDark:{value:_.tex},uCell:D(),uPhoto:D(),uEdge:D(),uBg:D(),uTow:D(),uFloor:D(),uScreen:{value:new d.Vector2},uView:{value:new d.Vector2},uVeil:{value:0},uSpark:{value:new d.Vector3},uSlide:{value:0},uGlide:{value:0},uRoll:{value:0},uDir:{value:1},uHalf:{value:1.5},uDpr:{value:1},uAxis:{value:o?1:0},uShade:{value:0},uFrom:{value:.6},uCrown:{value:0}}}),l=new d.Mesh(new d.PlaneGeometry(1,1),t);return l.userData.pic={w:o?780:512,h:o?320:1600},l.frustumCulled=!1,E.add(l),l}),ee.forEach((e,t)=>b.cue(e,t*.14+.55,2.78,{fade:.2,y:8})),b.cue(v,4.2,F+1,{fade:.35,y:14}),b.cue(x(".end-role"),4.3,F+1,{fade:.35,y:14}),b.cue(x(".end-line"),4.4,F+1,{fade:.35,y:14}),b.cue(x(".end-links"),4.5,F+1,{fade:.35,y:14}),b.cue(x(".end-more"),4.6,F+1,{fade:.35,y:0}),O(),document.fonts?.ready.then(()=>{y.length&&O()}),cancelAnimationFrame(j),le(),U.compile(E,Z)},resize(){y.length&&O()},frame(e){const t=k.h,l=c(e,3.95,4.55),g=Q(t+n.pitch,n.crown,l),u=w.soft(c(e,4.52,4.75)),h=w.soft(c(e,3.82,3.95))*(1-w.soft(c(e,4.6,4.8))),M=w.io(c(e,3.82,3.96));y.forEach((P,z)=>{const i=P.material.uniforms,A=i.uCell.value,m=P.userData.dir,V=o?A.z:A.w,T=w.io(c(e,z*.14,z*.14+.72));i.uSlide.value=m*(1-T)*V,i.uGlide.value=he?0:-m*V*.012*(2*c(e,0,3.6)-1),i.uRoll.value=w.io(c(e,2.82+z*.07,3.42+z*.07)),i.uHalf.value=1.5*(1-w.io(c(e,3.45,3.85))),i.uFloor.value.set(g,n.floor0,n.pitch,n.crown),i.uCrown.value=u,i.uVeil.value=o?0:.5*w.soft(c(e,4,4.5)),i.uSpark.value.set(n.tx,e<3.95?Q(t+60,t-6,M):Q(g,n.crown-60*n.pitch/10,c(e,4.55,4.8)),h)})},draw(e){e.render(E,Z)},free(){cancelAnimationFrame(j),oe(!1),L=null,C=null,y.forEach(e=>{e.geometry.dispose(),e.material.dispose()}),E.clear(),y=[]}}}export{be as default};
