import*as e from"three";const v=3.47/84,y=-4.5,g=84,b=.013,f=3,M=24,N=`
attribute vec2 aCell;                   // column in the whole wall (all sections), row from the floor
attribute vec4 aRnd;
uniform float uTile, uFlip, uAxis, uSpread, uJitter, uRadius, uCols, uShift, uLift, uMode;
uniform vec4 uSpan;                     // x0, y0, x1, y1 in metres: the part of the wall in view, for the other ways of turning
uniform vec2 uFrom;
uniform vec4 uCalm2;                    // the small line under the sign: the second quiet place
varying float vSec;                     // which section of the wall: 0 = the middle one
uniform vec4 uRip, uCalm;               // a ripple: centre x, y, radius, strength (radians); and the words' rectangle, where it stays small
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
  // a ripple: a ring of tiles tips towards where it came from and swings back; it never shows its back
  if (uRip.w > 0. && k == 0.) {
    vec2 rd = c - uRip.xy;
    float far = max(length(rd), 1e-3), ph = (far - uRip.z) / .4;
    if (abs(ph) < 1.) {
      float ring = cos(ph * 1.5707963);
      float tip = uRip.w * ring * ring * (.82 + .36 * aRnd.w);
      // quiet under the words, rising softly over six tiles around them
      float off1 = length(max(max(uCalm.xy - c, c - uCalm.zw), 0.)), off2 = length(max(max(uCalm2.xy - c, c - uCalm2.zw), 0.));
      tip *= mix(.07, 1., smoothstep(0., 6. * T, min(off1, off2)));
      // still in the header's band at the top of the screen: tipped tiles there spoil the link's letters
      vec4 on = projectionMatrix * viewMatrix * vec4(c, ${y.toFixed(2)}, 1.);
      tip *= 1. - smoothstep(.45, .68, on.y / on.w);
      vec2 n = vec2(-rd.y, rd.x) / far;          // tipping about the ring's own direction
      float ct = cos(tip), st = sin(tip), it = 1. - ct;
      R = mat3(ct + n.x * n.x * it, n.x * n.y * it, -n.y * st,  n.x * n.y * it, ct + n.y * n.y * it, n.x * st,  n.y * st, -n.x * st, ct);
      turn = st;
    }
  }
  float open = smoothstep(0., .25, abs(turn));
  vec3 p = position * vec3(vec2(T * mix(1.004, .965, open)), ${b.toFixed(4)});
  p = R * p;
  p.z += abs(turn) * uLift * (.75 + .5 * aRnd.w) - ${(b/2).toFixed(4)};
  p.xy += c;
  p.z += ${y.toFixed(2)};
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
}`,Q=`
precision highp float;
uniform sampler2D uA, uAn, uB, uBn, uGrain;
uniform float uHasAn, uHasBn, uCols, uRow0, uRowsPic, uShift, uLamp, uQuietAmt, uTile, uBond, uEnds;
uniform vec4 uNum;                      // number rectangle: column, row (from floor), columns, rows
uniform vec4 uQuiet;                    // x0, y0, x1, y1 in metres: joints and glare fade under the words
uniform vec3 uWhite;
uniform float uOnce, uSheen;
uniform vec2 uClean;                    // the rows between the two bands
varying float vSec;
varying vec3 vW, vN, vT, vB;
varying vec2 vQ;
varying vec4 vCell, vRnd;
varying float vSide;

vec4 laid(sampler2D base, sampler2D num, float has, vec2 cell) {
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
  if (uOnce > .5 && abs(vSec) > .5 && cell.y > uClean.x && cell.y < uClean.y) m = vec4(0.);   // no second sign or logo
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
}`;function W({grain:z}){const i=new e.DataTexture(new Uint8Array(4),1,1);i.needsUpdate=!0;const t={uCalm2:{value:new e.Vector4},uOnce:{value:1},uSheen:{value:1},uClean:{value:new e.Vector2(19.2,55.8)},uTile:{value:v},uFlip:{value:0},uAxis:{value:0},uSpread:{value:2.5},uJitter:{value:.2},uRadius:{value:3},uRip:{value:new e.Vector4(0,0,0,0)},uCalm:{value:new e.Vector4(9,9,8,8)},uCols:{value:84},uShift:{value:0},uLift:{value:.032},uFrom:{value:new e.Vector2},uStill:{value:new e.Vector4(9,9,8,8)},uStill2:{value:new e.Vector4(9,9,8,8)},uQuiet:{value:new e.Vector4(9,9,8,8)},uQuietAmt:{value:0},uA:{value:i},uAn:{value:i},uB:{value:i},uBn:{value:i},uHasAn:{value:0},uHasBn:{value:0},uGrain:{value:z},uRow0:{value:12},uRowsPic:{value:52},uNum:{value:new e.Vector4(6,19,36,29)},uMode:{value:0},uBond:{value:0},uEnds:{value:0},uSpan:{value:new e.Vector4(-2,0,2,3)},uLamp:{value:0},uWhite:{value:new e.Vector3(.905,.893,.852)}},d=new e.ShaderMaterial({uniforms:t,vertexShader:N,fragmentShader:Q}),r=new e.Group,h=new e.MeshBasicMaterial({color:9406844,depthFunc:e.AlwaysDepth}),s=new e.Mesh(new e.PlaneGeometry(40,g*v),h);s.position.set(0,g*v/2,y-b-.002),r.add(s);let o=null;const m=()=>t.uFlip.value===0&&t.uRip.value.w===0,A=a=>{a.depthFunc=m()?e.AlwaysDepth:e.LessEqualDepth};s.renderOrder=-20;function B(a,n,k){if(t.uRow0.value=n,t.uRowsPic.value=k,o&&t.uCols.value===a)return;t.uCols.value=a,t.uClean.value.set(...a<60?[8.2,72.8]:[19.2,55.8]),o&&(r.remove(o),o.geometry.dispose());const S=new e.BoxGeometry(1,1,1),u=new e.InstancedBufferGeometry;u.index=S.index;for(const l of["position","normal","uv"])u.setAttribute(l,S.attributes[l]);const C=a<60?f+2:f,p=a*C,T=(C-f)/2*a,c=p*g,x=new Float32Array(c*2),R=new Float32Array(c*4);let q=12345;const F=()=>(q=q*16807%2147483647)/2147483647;for(let l=0;l<c;l++){x[2*l]=l%p-T,x[2*l+1]=Math.floor(l/p);for(let w=0;w<4;w++)R[4*l+w]=F()}u.setAttribute("aCell",new e.InstancedBufferAttribute(x,2)),u.setAttribute("aRnd",new e.InstancedBufferAttribute(R,4)),u.instanceCount=c,o=new e.Mesh(u,d),o.frustumCulled=!1,o.renderOrder=-10,o.onBeforeRender=()=>{A(d),u.setDrawRange(m()?M:0,m()?6:1/0)},r.add(o)}return{group:r,u:t,layout:B,states(a,n){t.uA.value=a.base,t.uAn.value=a.num||i,t.uHasAn.value=a.num?1:0,t.uB.value=n.base,t.uBn.value=n.num||i,t.uHasBn.value=n.num?1:0},rest(a){h.color.setHex(a?14605264:9406844)},slide(a){const n=t.uCols.value*v;t.uShift.value=a-Math.round(a/n)*n},dispose(){o?.geometry.dispose(),s.geometry.dispose(),d.dispose(),h.dispose(),i.dispose(),o=null,r.clear()}}}export{g as ROWS,v as TILE,y as WALL_Z,W as createWall};
