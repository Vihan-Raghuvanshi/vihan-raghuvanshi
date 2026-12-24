import*as a from"three";import{LANDING as H}from"../data/landing.js";const L={alpha:1,x:0,half:1e5,zoom:1},q=5,b=2.35,w=6.15,c=.55,x=.55,M=t=>{const e=Math.min(1,Math.max(0,(t-w)/c));return b*(t-q-x*c*(e*e*e-e*e*e*e/2)-x*Math.max(0,t-w-c))},O=t=>{const e=Math.min(1,Math.max(0,(t-w)/c));return b*(1-x*e*e*(3-2*e))},V=1.02,W=2.45,y=[[1,2],[2,5],[3,0],[4,0],[5,0],[6,0],[7,0],[8,0],[9,0],[10,0],[3,3],[12,5],[7,4],[4,2],[14,1],[0,0],[8,3],[5,4],[9,2],[13,0],[6,5],[2,1],[11,3],[15,0]],C="uniform float uOn; varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy * 2.0 * uOn, 0.0, 1.0); }",F=`
uniform sampler2D map;
uniform vec2 uView;
uniform float uRoof, uEnd, uBlur, uSamples, uAlpha, uX, uHalf, uZoom;
uniform vec3 uStone, uGlass, uShadow, uWarm;
uniform vec2 uFloors[${y.length}];
varying vec2 vU;
const vec2 CELL = vec2(236.0, 96.0), SHEET = vec2(1652.0, 1536.0);

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
// the building at p (screen pixels): the photo's cells, regraded to the morning
vec3 wall(vec2 p, vec2 gx, vec2 gy) {
  float full = uView.y / 9.0, fh = full * uZoom, pivot = uView.y * 0.45;
  float cw = fh * CELL.x / CELL.y;
  float x = (p.x - uX) / cw + 3.5, y = (p.y - pivot) / fh + (pivot - uRoof) / full;
  float col = floor(x), row = floor(y);
  vec2 f = uFloors[int(mod(row, ${y.length}.0))];
  vec2 q = vec2(fract(x), fract(y)) * CELL;
  bool glass = q.x > 14.0 && q.x < 222.0 && q.y > 18.0 && q.y < 79.0;
  // the rooms lie behind the stone: inside the window the picture shifts a little with the height we see it from
  if (glass) q.y = clamp(q.y + (p.y / uView.y - 0.5) * 9.0, 18.0, 79.0);
  // every pillar is cut from the same place of the photo, so it runs straight through all floors
  float src = q.x < 15.0 || q.x > 221.0 ? 3.0 : mod(col + f.y, 7.0);
  vec3 c = textureGrad(map, vec2((src * CELL.x + q.x) / SHEET.x, 1.0 - (f.x * CELL.y + q.y) / SHEET.y), gx, gy).rgb;
  float lum = dot(c, vec3(0.3, 0.55, 0.15));
  // the tower's upright stone piers: each bay is three tall windows
  float bay = mod(q.x - 14.0, 208.0 / 3.0);
  float pier = max(1.0 - smoothstep(5.0, 7.0, min(bay, 208.0 / 3.0 - bay)), 1.0 - step(14.0, q.x) * step(q.x, 222.0));
  vec3 stone = uStone * (0.72 + 1.35 * min(glass ? 0.2 : lum, 0.45));
  // the metal panel between one floor's window and the next lies deeper than the piers
  if (!glass) return mix(stone * 0.74, stone * 1.08, pier);
  if (pier > 0.99) return stone * 1.08;
  // the pale sky in the glass, deeper towards the sill, with a trace of the room behind
  float h = clamp((q.y - 18.0) / 61.0, 0.0, 1.0);
  vec3 sky = mix(uGlass, uStone * 1.12, smoothstep(0.1, 1.0, h));
  sky *= 0.9 + 0.3 * lum + 0.05 * sin(x * 2.3 + y * 0.9);
  float lit = step(0.78, hash(vec2(col, row))) * smoothstep(0.3, 0.75, lum);
  return mix(mix(sky, uWarm * (0.55 + 0.5 * lum), lit), stone * 1.08, pier);
}
void main() {
  vec2 p = vec2(vU.x, 1.0 - vU.y) * uView;
  float H = uView.y, fh = H / 9.0 * uZoom, W = uView.x;
  // inside the tower's own width, which grows until it is the whole window
  float soft = 6.0 + 0.16 * W * smoothstep(0.1 * W, 0.7 * W, uHalf);
  float a = uAlpha * smoothstep(uHalf + soft, uHalf - soft, abs(p.x - uX)) * smoothstep(0.0, 0.16 * H, uEnd - p.y);
  if (a <= 0.0) discard;
  vec2 k = CELL.y / fh * vec2(1.0) / SHEET;
  vec2 gx = vec2(k.x, 0.0), gy = vec2(0.0, -max(k.y, uBlur * k.y / uSamples));
  vec3 c = vec3(0.0);
  if (uBlur > 0.6) {
    // smeared along the movement, so that the even rows do not flicker
    for (float i = 0.0; i < uSamples; i++) { float t = (i + 0.5) / uSamples - 0.5; c += wall(p + vec2(0.0, t * uBlur), gx, gy); }
    c /= uSamples;
  } else c = wall(p, gx, gy);
  // its lower end: a band of shaded stone close to us, no line anywhere
  c = mix(uShadow * 0.62, c, smoothstep(0.07 * H, 0.32 * H, uEnd - p.y));
  // the side the words are on lies a little deeper in the shade, across the whole width, and under the header
  c *= 1.0 - 0.34 * (1.0 - smoothstep(0.05 * W, 0.75 * W, p.x));
  c *= 1.0 - 0.2 * (1.0 - smoothstep(20.0, 150.0, p.y));
  gl_FragColor = vec4(c * a, a);
}`;function G(t,e){return{map:t.tex(`img/street/facade${e.phone?"-p":""}.webp`,{aniso:8})}}const m=t=>new a.Vector3(...t.map(e=>e/255));function T(t,e){const n=H.light,p=new a.ShaderMaterial({vertexShader:C,fragmentShader:F,uniforms:{map:{value:t.map.tex},uView:{value:new a.Vector2(1,1)},uAlpha:{value:0},uX:{value:0},uHalf:{value:1e5},uZoom:{value:1},uStone:{value:m(n.stone)},uGlass:{value:m(n.glass)},uShadow:{value:m(n.shadow)},uWarm:{value:m(n.warm)},uRoof:{value:9999},uEnd:{value:19999},uBlur:{value:0},uSamples:{value:6},uOn:{value:0},uFloors:{value:y.map(([l,f])=>new a.Vector2(l,f))}},transparent:!0,depthTest:!1,depthWrite:!1,blending:a.CustomBlending,blendSrc:a.OneFactor,blendDst:a.OneMinusSrcAlphaFactor}),i=new a.Mesh(new a.PlaneGeometry(1,1),p);i.renderOrder=e,i.frustumCulled=!1;const o=p.uniforms;let g=!1;return{mesh:i,get overHeader(){return g},set(l,f,u){const s=u.h,S=s*(V-M(l)),v=S+s*W,r=L,d=l<4.7?0:l>6?1:r.alpha,h=l>6;o.uOn.value=d>.002&&v>0?1:0,g=d>.9&&(h||r.half>u.w*.55)&&v-.1*s>30,o.uView.value.set(u.w,s),o.uRoof.value=S,o.uEnd.value=v,o.uAlpha.value=d,o.uX.value=h?u.w/2:r.x,o.uHalf.value=h?u.w*1.2:r.half,o.uZoom.value=h?1:r.zoom;const E=Math.min(s/18,O(l)*s*Math.abs(f)/60*.8)*o.uZoom.value;o.uBlur.value=E,o.uSamples.value=Math.min(10,Math.max(4,Math.ceil(E/3)))},dispose(){i.geometry.dispose(),p.dispose()}}}export{T as createFacade,L as facadeGate,G as facadeTextures};
