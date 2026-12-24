import*as t from"three";const v=3.47/84,q=-4.5,y=84,g=.013,f=3,F=24,W=`
attribute vec2 aCell;                   // column in the whole wall (all sections), row from the floor
attribute vec4 aRnd;
uniform float uTile, uFlip, uAxis, uSpread, uJitter, uRadius, uCols, uShift, uLift, uMode;
uniform vec4 uSpan;                     // x0, y0, x1, y1 in metres: the part of the wall in view, for the other ways of turning
uniform vec2 uFrom;
varying float vSec;                     // which section of the wall: 0 = the middle one
uniform vec4 uStill, uStill2;           // x0, y0, x1, y1 in metres: these tiles stay as they are (under words)
varying vec3 vW, vN, vT, vB;
varying vec2 vQ;
varying vec4 vCell;                     // column in the section, row, face (0 front, 1 back, 2 side), turning 0..1
varying vec4 vRnd;
varying float vSide;
float vh(vec2 p) { p = fract(p * vec2(233.34, 851.73)); p += dot(p, p + 23.45); return fract(p.x * p.y); }
// when a tile's turn comes, 0..1
float delay(vec2 c) {
  if (uMode < .5) return clamp(distance(c, uFrom) / uRadius, 0., 1.);
  vec2 p = clamp((c - uSpan.xy) / (uSpan.zw - uSpan.xy), 0., 1.);
  if (uMode < 1.5) return p.x;
  if (uMode < 2.5) {                    // a departure board: three rows of tiles at a time, from the top, each from the left
    float band = 3. * uTile, rows = ceil((uSpan.w - uSpan.y) / band);
    return clamp((floor((uSpan.w - c.y) / band) + .45 * p.x) / rows, 0., 1.);
  }
  if (uMode < 3.5) return (p.x + 1. - p.y) * .5;
  if (uMode < 4.5) {                    // lights going on: many places at once, each at its own moment
    float size = .46, best = 9., when = 0.;
    vec2 g = floor(c / size);
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
      vec2 k = g + vec2(float(i), float(j)), seed = (k + vec2(vh(k), vh(k + 19.1))) * size;
      float far = distance(c, seed);
      if (far < best) { best = far; when = vh(k + 7.3); }
    }
    return clamp(when * .66 + best / size * .34, 0., 1.);
  }
  if (uMode < 5.5) return clamp(abs(p.x - .5) * 2., 0., 1.);
  return p.y;
}
void main() {
  float T = uTile;
  vec2 c = vec2((aCell.x - uCols * ${(f/2).toFixed(1)} + .5) * T + uShift, (aCell.y + .5) * T);
  float d = delay(c);
  float k = clamp(uFlip * (uSpread + uJitter + 1.) - d * uSpread - aRnd.x * uJitter, 0., 1.);
  vec2 n = c + (aRnd.yz - .5) * T * 4.;
  if (n.x > uStill.x && n.x < uStill.z && n.y > uStill.y && n.y < uStill.w) k = 0.;
  if (c.x > uStill2.x && c.x < uStill2.z && c.y > uStill2.y && c.y < uStill2.w) k = 0.;
  k = k * k * k * (k * (k * 6. - 15.) + 10.);
  float a = k * 3.14159265, turn = sin(a);
  float s = sin(a), co = cos(a);
  mat3 R = uAxis < .5 ? mat3(co, 0., -s, 0., 1., 0., s, 0., co) : mat3(1., 0., 0., 0., co, s, 0., -s, co);
  float open = smoothstep(0., .25, abs(turn));
  vec3 p = position * vec3(vec2(T * mix(1.004, .965, open)), ${g.toFixed(4)});
  p = R * p;
  p.z += abs(turn) * uLift * (.75 + .5 * aRnd.w) - ${(g/2).toFixed(4)};
  p.xy += c;
  p.z += ${q.toFixed(2)};
  float face = normal.z > .5 ? 0. : normal.z < -.5 ? 1. : 2.;
  vN = R * normal;
  // the tile's own right and up, as the front shows them
  vT = R * vec3(face == 1. && uAxis < .5 ? -1. : 1., 0., 0.);
  vB = R * vec3(0., face == 1. && uAxis > .5 ? -1. : 1., 0.);
  vQ = uv * 2. - 1.;
  if (face == 1.) vQ = vec2(position.x, position.y) * 2. * (uAxis < .5 ? vec2(-1., 1.) : vec2(1., -1.));
  else if (face == 0.) vQ = position.xy * 2.;
  vSide = position.z + .5;              // 1 at the glaze, 0 at the back of the tile
  vSec = floor(aCell.x / uCols) - 1.;
  float col = mod(aCell.x, uCols);
  vCell = vec4(col, aCell.y, face, abs(turn));
  vRnd = aRnd;
  vW = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`,N=`
precision highp float;
uniform sampler2D uA, uAn, uB, uBn, uGrain;
uniform float uHasAn, uHasBn, uCols, uRow0, uRowsPic, uShift, uLamp, uQuietAmt, uTile, uBond, uEnds;
uniform vec4 uNum;                      // number rectangle: column, row (from floor), columns, rows
uniform vec4 uQuiet;                    // x0, y0, x1, y1 in metres: joints and glare fade under the words
uniform vec3 uWhite;
uniform float uOnce, uSheen, uFoot;
uniform vec2 uClean;                    // the rows between the two bands
// small phones (data/stops.js screenLayout): the sign and the upper band are taken from the same picture and drawn elsewhere
uniform float uSlim, uWrap;
uniform vec4 uSignSrc, uSignDst;        // column, row, columns, rows: in the picture, on the wall
uniform vec2 uBandSrc, uBandDst;        // row, rows
varying float vSec;
varying vec3 vW, vN, vT, vB;
varying vec2 vQ;
varying vec4 vCell, vRnd;
varying float vSide;

vec4 pic(sampler2D base, vec2 cell) {
  vec2 u = vec2(cell.x / uCols, (cell.y - uRow0) / uRowsPic);
  return texture2D(base, u) * step(0., u.y) * step(u.y, 1.);
}
vec4 slim(sampler2D base, sampler2D num, float has, vec2 cell) {
  float x = cell.x + vSec * uCols;      // counted from the middle section, also left and right of it
  vec4 c = vec4(0.);
  if (cell.y >= uBandDst.x && cell.y < uBandDst.x + uBandDst.y) {
    float k = uBandSrc.y / uBandDst.y;
    c = pic(base, vec2(mod(x * k, uCols), uBandSrc.x + (cell.y - uBandDst.x) * k));
  }
  if (uOnce < .5) x = mod(x + uWrap, uCols) - uWrap;
  vec2 s = (vec2(x, cell.y) - uSignDst.xy) / uSignDst.zw;
  if (s.x >= 0. && s.x <= 1. && s.y >= 0. && s.y <= 1.) c = pic(base, uSignSrc.xy + s * uSignSrc.zw);
  if (has > .5) {
    vec2 w = (vec2(x, cell.y) - uNum.xy) / uNum.zw;
    vec4 d = texture2D(num, w) * step(0., w.x) * step(w.x, 1.) * step(0., w.y) * step(w.y, 1.);
    c = d + c * (1. - d.a);
  }
  return c;
}
vec4 laid(sampler2D base, sampler2D num, float has, vec2 cell) {
  if (uSlim > .5) return slim(base, num, has, cell);
  // cell = position in tiles inside the section (columns, rows from the floor)
  if (uEnds > .5 && vSec > .5) { cell.x = mod(cell.x, 4.); has = 0.; }      // the last wall ends (scenes/out.js): past its own section only bands and plain tiles
  vec2 u = vec2(cell.x / uCols, (cell.y - uRow0) / uRowsPic);
  vec4 c = texture2D(base, u);
  c *= step(0., u.y) * step(u.y, 1.);
  if (has > .5) {
    vec2 w = (cell - uNum.xy) / uNum.zw;
    vec4 d = texture2D(num, w);
    d *= step(0., w.x) * step(w.x, 1.) * step(0., w.y) * step(w.y, 1.);
    c = d + c * (1. - d.a);
  }
  return c;
}
float sq(float x) { return x * x; }     // not pow(): undefined for negative numbers, some graphics chips draw black then
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rect(vec2 p, vec4 r, float soft) {
  vec2 d = max(r.xy - p, p - r.zw);
  return 1. - smoothstep(0., soft, length(max(d, 0.)));
}

void main() {
  float face = vCell.z, turn = vCell.w;
  vec3 V = normalize(cameraPosition - vW);
  vec3 N = normalize(vN);
  if (face > 1.5) {                     // the edge of a turning tile: pale under the glaze, dark body behind
    vec3 body = mix(vec3(.40, .37, .32), vec3(.78, .74, .65), smoothstep(.35, .9, vSide));
    float l = .55 + .5 * clamp(dot(N, normalize(vec3(-.4, .7, .6))), 0., 1.);
    gl_FragColor = vec4(body * l, 1.);
    return;
  }
  vec2 cell = vCell.xy + .5 + vQ * .5;
  vec4 m = face > .5 ? laid(uB, uBn, uHasBn, cell) : laid(uA, uAn, uHasAn, cell);
  if (uSlim < .5 && uOnce > .5 && abs(vSec) > .5 && cell.y > uClean.x && cell.y < uClean.y) m = vec4(0.);   // no second sign or logo
  if (cell.y < uFoot) m = vec4(0.);                  // plain tiles down to the floor (phones)
  float quiet = rect(vW.xy, uQuiet, uTile * 5.) * uQuietAmt;
  vec2 id = vCell.xy + floor((vW.x - uShift) / (uCols * uTile) + .5) * vec2(17.3, 0.);
  // 2:1 tiles in running bond: two squares of the grid make one tile, every other row shifted by one
  float half_ = 0.;
  vec2 bq = vQ;                         // position on the whole tile, -1..1
  if (uBond > .5) {
    float shifted = vCell.x + mod(vCell.y, 2.);
    half_ = mod(shifted, 2.) < .5 ? -1. : 1.;
    bq.x = (vQ.x + half_) * .5;
    id = vec2(floor(shifted / 2.), vCell.y) + floor((vW.x - uShift) / (uCols * uTile) + .5) * vec2(17.3, 0.);
  }
  float h1 = hash(id), h2 = hash(id + 7.7), h3 = hash(id + 3.1);
  vec2 aq = abs(bq);

  // white glazed tile: each a shade of its own, a trace of the real stone surface
  vec3 white = uWhite * (1. + (h1 - .5) * .058 * (1. - .7 * quiet));
  white += (h2 - .5) * vec3(.012, .002, -.014) * (1. - .7 * quiet);
  float grain = texture2D(uGrain, (floor(vec2(h2, h3) * 8.) + .12 + .76 * (vQ * .5 + .5)) / 8.).g;
  white *= 1. + (grain - .855) * .55 * (1. - .75 * quiet);
  // pillow: the glaze pools a little at the rim
  float rim = smoothstep(.72, 1., max(aq.x, aq.y));
  float side = uBond > .5 ? .5 : 0.;   // a long tile's ends are half as far apart in its own measure
  white *= 1. + (smoothstep(.7, .93, bq.y) * .028 - smoothstep(.7, .93, -bq.y) * .045 + smoothstep(mix(.75, .87, side * 2.), mix(.94, .97, side * 2.), -bq.x) * .016 - smoothstep(mix(.75, .87, side * 2.), mix(.94, .97, side * 2.), bq.x) * .024) * (1. - .85 * quiet);
  // the joint: light and thin, gone under the words
  float e = uBond > .5 ? min((1. - aq.y) * .5, 1. - aq.x) : (1. - max(aq.x, aq.y)) * .5, fw = max(fwidth(vQ.x), fwidth(vQ.y)) * .5 + 1e-4;
  float line = clamp((.028 - e) / fw + .5, 0., 1.) * min(1., .05 / fw);
  white = mix(white, vec3(.72, .695, .63), line * mix(.85, .09, quiet));

  vec3 col = white * (1. - m.a) + m.rgb;

  // each tile sits a hair off true, so the reflections break up from tile to tile as on a real wall
  float loose = (1. - .75 * m.a) * (1. - .85 * quiet);
  vec2 tilt = (vec2(h2, h3) - .5) * .05 * loose + bq * .022 * (1. - .7 * quiet) * (1. - .6 * m.a);
  vec3 T = normalize(vT), B = normalize(vB);
  vec3 Ng = normalize(N + T * tilt.x + B * tilt.y);
  float light = 1.;
  // light falls from lamps overhead: a touch brighter at eye height and above, dimmer towards the floor
  light *= .9 + .115 * smoothstep(.0, 2.2, vW.y) - .05 * smoothstep(2.6, 3.47, vW.y);
  light *= 1. - .07 * smoothstep(1.1, 3.6, abs(vW.x - cameraPosition.x * .5));
  col *= light * (.62 + .38 * clamp(Ng.z, 0., 1.));
  // soft reflections of the platform lamps: they slide over the glaze as the camera moves
  vec3 R = reflect(-V, Ng);
  float d = 2.3 / max(R.z, .2);
  vec2 q = vW.xy + R.xy * d;
  float dx = mod(q.x - uLamp + 1.2, 2.4) - 1.2;
  float tube = exp(-sq(sq(dx / .8))) * exp(-sq((q.y - 2.92) / .2));
  float wx = mod(q.x - uLamp * 1.3 + 3.5, 5.2) - 2.6;      // the wide shine comes round again every 5.2 m
  float wide = exp(-sq(wx / 1.1) - sq((q.y - 2.2) / .95));
  float glare = (tube * .085 * (.75 + .25 * uSheen) + wide * .075 * uSheen) * (1. - .55 * quiet);
  col += vec3(1., .97, .91) * glare * (1. - .6 * dot(col, vec3(.3, .6, .1)) * (1. - tube));
  // a glint while the tile turns
  if (turn > .01) {
    vec3 H = normalize(V + normalize(vec3(-.45, .55, .7)));
    float s = pow(clamp(dot(N, H), 0., 1.), 60.);
    col = col * (1. - .2 * turn * (1. - clamp(N.z, 0., 1.))) + vec3(1., .96, .88) * s * .5 * turn;
    col *= 1. - .16 * turn * smoothstep(.82, 1., max(aq.x, aq.y));
  }
  col += (hash(gl_FragCoord.xy) - .5) / 255.;
  gl_FragColor = vec4(col, 1.);
}`;function M({grain:z}){const u=new t.DataTexture(new Uint8Array(4),1,1);u.needsUpdate=!0;const a={uFoot:{value:0},uOnce:{value:1},uSheen:{value:1},uClean:{value:new t.Vector2(19.2,55.8)},uTile:{value:v},uFlip:{value:0},uAxis:{value:0},uSpread:{value:2.5},uJitter:{value:.2},uRadius:{value:3},uCols:{value:84},uShift:{value:0},uLift:{value:.032},uFrom:{value:new t.Vector2},uStill:{value:new t.Vector4(9,9,8,8)},uStill2:{value:new t.Vector4(9,9,8,8)},uQuiet:{value:new t.Vector4(9,9,8,8)},uQuietAmt:{value:0},uA:{value:u},uAn:{value:u},uB:{value:u},uBn:{value:u},uHasAn:{value:0},uHasBn:{value:0},uGrain:{value:z},uRow0:{value:12},uRowsPic:{value:52},uNum:{value:new t.Vector4(6,19,36,29)},uSlim:{value:0},uWrap:{value:0},uSignSrc:{value:new t.Vector4},uSignDst:{value:new t.Vector4(0,0,1,1)},uBandSrc:{value:new t.Vector2},uBandDst:{value:new t.Vector2(0,1)},uMode:{value:0},uBond:{value:0},uEnds:{value:0},uSpan:{value:new t.Vector4(-2,0,2,3)},uLamp:{value:0},uWhite:{value:new t.Vector3(.905,.893,.852)}},d=new t.ShaderMaterial({uniforms:a,vertexShader:W,fragmentShader:N}),s=new t.Group,m=new t.MeshBasicMaterial({color:9406844,depthFunc:t.AlwaysDepth}),r=new t.Mesh(new t.PlaneGeometry(40,y*v),m);r.position.set(0,y*v/2,q-g-.002),s.add(r);let l=null;const h=()=>a.uFlip.value===0,R=e=>{e.depthFunc=h()?t.AlwaysDepth:t.LessEqualDepth};r.renderOrder=-20;function A(e,n,D){if(a.uRow0.value=n,a.uRowsPic.value=D,l&&a.uCols.value===e)return;a.uCols.value=e,a.uClean.value.set(...e<60?[8.2,72.8]:[19.2,55.8]),l&&(s.remove(l),l.geometry.dispose());const S=new t.BoxGeometry(1,1,1),i=new t.InstancedBufferGeometry;i.index=S.index;for(const o of["position","normal","uv"])i.setAttribute(o,S.attributes[o]);const b=e<60?f+2:f,p=e*b,k=(b-f)/2*e,c=p*y,w=new Float32Array(c*2),C=new Float32Array(c*4);let B=12345;const T=()=>(B=B*16807%2147483647)/2147483647;for(let o=0;o<c;o++){w[2*o]=o%p-k,w[2*o+1]=Math.floor(o/p);for(let x=0;x<4;x++)C[4*o+x]=T()}i.setAttribute("aCell",new t.InstancedBufferAttribute(w,2)),i.setAttribute("aRnd",new t.InstancedBufferAttribute(C,4)),i.instanceCount=c,l=new t.Mesh(i,d),l.frustumCulled=!1,l.renderOrder=-10,l.onBeforeRender=()=>{R(d),i.setDrawRange(h()?F:0,h()?6:1/0)},s.add(l)}return{group:s,u:a,layout:A,arrange(e){a.uNum.value.set(...e.num),a.uSlim.value=e.slim?1:0,e.slim&&(a.uSignSrc.value.set(...e.slim.src),a.uSignDst.value.set(...e.slim.sign),a.uBandSrc.value.set(...e.slim.bandSrc),a.uBandDst.value.set(...e.slim.bandDst),a.uWrap.value=e.slim.wrap)},states(e,n){a.uA.value=e.base,a.uAn.value=e.num||u,a.uHasAn.value=e.num?1:0,a.uB.value=n.base,a.uBn.value=n.num||u,a.uHasBn.value=n.num?1:0},rest(e){m.color.setHex(e?14605264:9406844)},slide(e){const n=a.uCols.value*v;a.uShift.value=e-Math.round(e/n)*n},dispose(){l?.geometry.dispose(),r.geometry.dispose(),d.dispose(),m.dispose(),u.dispose(),l=null,s.clear()}}}export{y as ROWS,v as TILE,q as WALL_Z,M as createWall};
