import*as o from"three";import{clamp as h,mix as v}from"../core/kit.js";const q=new o.OrthographicCamera(-1,1,1,-1,0,1),m={stairs:{url:"img/out/stairs.webp",w:2400,h:3601,alpha:!0},square:{url:"img/park/square.webp",depth:"img/park/square-d.webp",w:4160,h:3120},road:{url:"img/park/summer.webp",depth:"img/park/summer-d.webp",w:2353,h:1568},trees:{url:"img/park/trees.webp",depth:"img/park/trees-d.webp",w:3024,h:2660},north:{url:"img/park/north.webp",depth:"img/park/north-d.webp",w:2560,h:2002}};function F(e,t,u){const r=m[t];return{map:e.tex(u?r.url.replace(".webp","-p.webp"):r.url,{alpha:!!r.alpha,aniso:8}),depth:r.depth?e.tex(r.depth,{mips:!1}):null}}function S(e,t,u,r,a){const i=Math.max(e.w/t.w,e.h/t.h)*a,n=e.w/i,p=e.h/i;return{x:h(u-n/2,0,Math.max(0,t.w-n)),y:h(r-p/2,0,Math.max(0,t.h-p)),w:n,h:p}}function D(e,t,u){const r=e.w*(t.w/e.w)**u,a=e.h*(t.h/e.h)**u;return{x:v(e.x+e.w/2,t.x+t.w/2,u)-r/2,y:v(e.y+e.h/2,t.y+t.h/2,u)-a/2,w:r,h:a}}const y="varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }",g=`
uniform sampler2D map, uDepth;
uniform vec4 uWin;
uniform vec3 uGain, uOut;
uniform vec2 uFoe;
uniform float uDrift, uOpacity, uShade, uHole, uKey;
varying vec2 vU;
void main() {
  vec2 p = uWin.xy + vec2(vU.x, 1. - vU.y) * uWin.zw, q = p;
  // walking forward: near things (white in the depth map) grow faster than far ones
  if (uDrift > 0.) for (int i = 0; i < 4; i++) q = uFoe + (p - uFoe) / (1. + uDrift * texture2D(uDepth, vec2(q.x, 1. - q.y)).r);
  vec4 c = textureGrad(map, vec2(q.x, 1. - q.y), vec2(dFdx(p.x), -dFdx(p.y)), vec2(dFdy(p.x), -dFdy(p.y)));
  c.rgb *= uGain;
  // beside a cut-out picture: the dark of the stairwell, unless we are walking past it
  if (uHole > .5 && (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.)) c = vec4(uOut, 1.) * step(uHole, 1.5);
  // the road under the words: a little darker towards the bottom edge, evenly from side to side
  c.rgb *= 1. - uShade * smoothstep(.4, 1., 1. - vU.y);
  // coming in over another picture: the dark places first, the light ones last, so every spot is sharp, one picture or the other
  if (uKey < 1.) c *= smoothstep(0., .2, uKey * 1.2 - min(1., 1.8 * dot(textureLod(map, vec2(q.x, 1. - q.y), 3.).rgb, vec3(.2126, .7152, .0722))));
  gl_FragColor = c * uOpacity;
}`,d={transparent:!0,depthTest:!1,depthWrite:!1,blending:o.CustomBlending,blendSrc:o.OneFactor,blendDst:o.OneMinusSrcAlphaFactor};function w(e,t){const u=new o.Mesh(new o.PlaneGeometry(2,2),e);return u.frustumCulled=!1,u.renderOrder=t,u}function U(e,t,u){const r=m[e],a={map:{value:t.map.tex},uDepth:{value:t.depth?.tex||null},uWin:{value:new o.Vector4(0,0,1,1)},uGain:{value:new o.Vector3(1,1,1)},uOut:{value:new o.Vector3(.055,.045,.035)},uFoe:{value:new o.Vector2(.5,.5)},uDrift:{value:0},uOpacity:{value:1},uShade:{value:0},uHole:{value:0},uKey:{value:1}},i=w(new o.ShaderMaterial({vertexShader:y,fragmentShader:g,uniforms:a,...d}),u);return{mesh:i,u:a,size:r,set(n,{opacity:p=1,key:l=1,gain:c,drift:x=0,foe:s,shade:f=0}={}){a.uWin.value.set(n.x/r.w,n.y/r.h,n.w/r.w,n.h/r.h),a.uDrift.value=x,a.uOpacity.value=p,a.uShade.value=f,a.uKey.value=l,c!==void 0&&a.uGain.value.setScalar(c),s&&a.uFoe.value.set(s[0],s[1]),i.visible=p>.001&&l>0}}}function O(e,t){const u={map:{value:e},uBox:{value:new o.Vector4}},r=w(new o.ShaderMaterial({uniforms:u,...d,vertexShader:"uniform vec4 uBox; varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(uBox.xy + position.xy * uBox.zw, 0., 1.); }",fragmentShader:"uniform sampler2D map; varying vec2 vU; void main(){ vec3 c = texture2D(map, vec2(vU.x * .25, vU.y * 2.)).rgb * mix(.8, .25, vU.x); gl_FragColor = vec4(c, 1.) * (1. - smoothstep(.55, 1., vU.x)); }"}),t);return r.geometry.scale(.5,.5,1),{mesh:r,set(a,i,n){r.visible=i+n>0&&i<a.w,u.uBox.value.set((i+n/2)/a.w*2-1,0,n/a.w*2,2)}}}export{m as PICS,D as between,q as camera,U as createPhoto,O as createPier,F as loadPic,S as windowOf};
