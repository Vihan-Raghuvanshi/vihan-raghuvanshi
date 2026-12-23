import*as o from"three";const g={x:-999,y:-999},w=5,y=2.35,h=6.15,s=.55,v=.55,E=t=>{const e=Math.min(1,Math.max(0,(t-h)/s));return y*(t-w-v*s*(e*e*e-e*e*e*e/2)-v*Math.max(0,t-h-s))},S=t=>{const e=Math.min(1,Math.max(0,(t-h)/s));return y*(1-v*e*e*(3-2*e))},L=1.02,H=2.45,f=[[1,2],[2,5],[3,0],[4,0],[5,0],[6,0],[7,0],[8,0],[9,0],[10,0],[3,3],[12,5],[7,4],[4,2],[14,1],[0,0],[8,3],[5,4],[9,2],[13,0],[6,5],[2,1],[11,3],[15,0]],b="uniform float uOn; varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy * 2.0 * uOn, 0.0, 1.0); }",q=`
uniform sampler2D map;
uniform vec2 uView, uSpot;
uniform float uRoof, uEnd, uBlur, uSamples;
uniform vec2 uFloors[${f.length}];
varying vec2 vU;
const vec2 CELL = vec2(236.0, 96.0), SHEET = vec2(1652.0, 1536.0);

// a cell of the straightened photo: q in cell pixels, y down
vec3 cell(vec2 q, float col, float floorNo, vec2 gx, vec2 gy) {
  return textureGrad(map, vec2((col * CELL.x + q.x) / SHEET.x, 1.0 - (floorNo * CELL.y + q.y) / SHEET.y), gx, gy).rgb;
}
// the building at p (screen pixels), d = pixels below the roof edge
vec3 wall(vec2 p, float d, float fh, vec2 gx, vec2 gy) {
  float cw = fh * CELL.x / CELL.y;
  float x = (p.x - uView.x * 0.5) / cw + 3.5 + 0.0, y = d / fh;
  float col = floor(x), row = clamp(floor(y), 0.0, ${f.length-1}.0);
  vec2 f = uFloors[int(row)];
  vec2 q = vec2(fract(x), fract(y)) * CELL;
  // the rooms lie behind the stone: inside the window the picture shifts a little with the height we see it from
  if (q.x > 14.0 && q.x < 222.0 && q.y > 18.0 && q.y < 79.0) q.y = clamp(q.y + (p.y / uView.y - 0.5) * 9.0, 18.0, 79.0);
  // every pillar is cut from the same place of the photo, so it runs straight through all floors
  float src = q.x < 15.0 || q.x > 221.0 ? 3.0 : mod(col + f.y, 7.0);
  return cell(q, src, f.x, gx, gy);
}
// dusk to blue evening: the stone turns from purple to blue, the lit windows keep their warm white
vec3 grade(vec3 c) {
  float lum = dot(c, vec3(0.3, 0.55, 0.15));
  vec3 cool = c * vec3(0.74, 1.04, 1.1) + vec3(0.0, 0.006, 0.016);
  return mix(cool, c * vec3(1.0, 1.0, 0.98), smoothstep(0.28, 0.62, lum));
}
void main() {
  vec2 p = vec2(vU.x, 1.0 - vU.y) * uView;
  float H = uView.y, fh = H / 9.0, d = p.y - uRoof;
  vec4 col = vec4(0.0);
  float edge = smoothstep(-0.006 * H, 0.007 * H, d);
  if (edge > 0.0 && p.y < uEnd) {
    vec2 k = CELL.y / fh * vec2(1.0) / SHEET;
    vec2 gx = vec2(k.x, 0.0), gy = vec2(0.0, -max(k.y, uBlur * k.y / uSamples));
    vec3 c = vec3(0.0);
    if (uBlur > 0.6) {
      // smeared along the movement, so that the even rows do not flicker
      for (float i = 0.0; i < uSamples; i++) { float t = (i + 0.5) / uSamples - 0.5; c += wall(p + vec2(0.0, t * uBlur), max(d + t * uBlur, 0.0), fh, gx, gy); }
      c /= uSamples;
    } else c = wall(p, max(d, 0.0), fh, gx, gy);
    c = grade(c);
    // the parapet, near the lens: the stone of the building almost black, a little sky on its lip, soft all over
    vec3 stone = textureLod(map, vec2((3.0 * CELL.x + 6.0 + fract(p.x / (0.5 * H)) * 0.0 + mod(p.x * 0.45, 200.0)) / SHEET.x, 1.0 - (7.0 * CELL.y + 3.0 + 9.0 * clamp(d / (0.12 * H), 0.0, 1.0)) / SHEET.y), 1.5).rgb;
    vec3 parapet = stone * vec3(0.24, 0.42, 0.62) + vec3(0.008, 0.013, 0.03);
    // a thin, soft trace of the evening sky on its upper edge, so that it reads as an edge in front of the city
    parapet = mix(parapet, vec3(0.5, 0.3, 0.42), 0.6 * exp(-pow((d - 0.006 * H) / (0.0045 * H), 2.0)));
    c = mix(parapet, c, smoothstep(0.075 * H, 0.15 * H, d));
    c *= mix(0.55, 1.0, smoothstep(0.1 * H, 0.34 * H, d));
    // its lower end: a dark stone band close to us, no line anywhere
    float low = uEnd - p.y;
    vec3 dark = vec3(0.022, 0.03, 0.055) + c * 0.06;
    c = mix(dark, c, smoothstep(0.07 * H, 0.3 * H, low));
    float a = edge * smoothstep(0.0, 0.13 * H, low);
    col = vec4(c, 1.0) * a + col * (1.0 - a);
  }
  // quiet behind the counter and under the header: the lit rooms are turned down there, the stone hardly
  float bright = smoothstep(0.08, 0.6, dot(col.rgb, vec3(0.3, 0.55, 0.15)));
  // (spread over some three windows each way, so that no patch shows)
  vec2 q = (p - uSpot) / vec2(min(1.7 * fh * CELL.x / CELL.y, 0.8 * uView.x), 3.0 * fh);
  float quiet = exp(-dot(q, q) * 1.1);
  col.rgb *= 1.0 - quiet * (0.25 + 0.5 * bright);
  col.rgb *= 1.0 - (1.0 - smoothstep(28.0, 120.0, p.y)) * (0.15 + 0.45 * bright) * step(uRoof, p.y);
  gl_FragColor = col;
}`;function C(t,e){return{map:t.tex(`img/street/facade${e.phone?"-p":""}.webp`,{aniso:8})}}function k(t,e){const u=new o.ShaderMaterial({vertexShader:b,fragmentShader:q,uniforms:{map:{value:t.map.tex},uView:{value:new o.Vector2(1,1)},uSpot:{value:new o.Vector2(-999,-999)},uRoof:{value:9999},uEnd:{value:19999},uBlur:{value:0},uSamples:{value:6},uOn:{value:0},uFloors:{value:f.map(([c,i])=>new o.Vector2(c,i))}},transparent:!0,depthTest:!1,depthWrite:!1,blending:o.CustomBlending,blendSrc:o.OneFactor,blendDst:o.OneMinusSrcAlphaFactor}),l=new o.Mesh(new o.PlaneGeometry(1,1),u);l.renderOrder=e,l.frustumCulled=!1;const r=u.uniforms;let d=!1;return{mesh:l,get overHeader(){return d},set(c,i,m){const a=m.h,n=a*(L-E(c)),p=n+a*H;r.uOn.value=p>0&&n-.02*a<a?1:0,d=n<32&&p-.1*a>30,r.uView.value.set(m.w,a),r.uRoof.value=n,r.uEnd.value=p;const x=Math.min(a/18,S(c)*a*Math.abs(i)/60*.8);r.uBlur.value=x,r.uSamples.value=Math.min(10,Math.max(4,Math.ceil(x/3))),r.uSpot.value.set(g.x,g.y)},dispose(){l.geometry.dispose(),u.dispose()}}}export{g as counterSpot,k as createFacade,C as facadeTextures};
