import*as r from"three";import{look as z}from"../core/look.js";import{MAP as i}from"./car.js";const Z={x:10.2,y:-2.67,z:-30.3},m=2.9,y=[.016,.02,.03],f={from:1.6,stop:3.9,far:40,doorsFrom:4.1,doorsTo:4.7},q=t=>Math.min(1,Math.max(0,t));function J(t){const o=q((t-f.from)/(f.stop-f.from)),l=q((t-f.stop+.03)/.4);return f.far*(1-o)*(1-o)-.03*Math.sin(Math.PI*l)*(1-.5*l)}function Q(t){return t<=f.from||t>=f.stop?0:2*f.far*(f.stop-t)/(f.stop-f.from)**2}const A="img/down/";function U(t){const o=(s,v=!0)=>t.tex(A+s+".webp",{alpha:v}),l={body:o("body"),window:o("window"),end:o("end",!1),leafL:o("leaf-l"),leafR:o("leaf-r"),floor:t.tex("img/down/floor.webp",{aniso:8}),carFloor:t.tex("img/down/carfloor.webp",{aniso:8,repeat:!0}),bodyS:o("body-s"),windowS:o("window-s"),insideS:o("inside-s",!1),notice:o("notice"),plate:o("plate"),inside:t.tex("img/car/car.webp",{alpha:!0,aniso:8}),insideLeaf:t.tex("img/car/leaf.webp",{alpha:!0,aniso:8}),print:t.tex(`img/car/map-${z.name}-${innerWidth/innerHeight<.8?"phone":"wide"}.webp`,{alpha:!0,aniso:8})};return l.handles=Object.values(l),l}const c=829,x=2400/c,b=2.4,_=600/560,u=x+b,F=4*u+_,B=1142/c,D=-B-u,d=D-F,g=2.75,h=-.35,e=t=>t.toFixed(6),W=`
varying vec3 vP;
void main() {
  vP = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,O=`
precision highp float;
uniform float uOffset, uBlur, uOpen;
varying vec3 vP;
`,T=O+`
uniform sampler2D body, win, endm, leafL, leafR, bodyS, winS, notice, plate;
vec2 gx, gy;
vec4 part(sampler2D s, float u, float v, float w) {
  return textureGrad(s, vec2(u, v), vec2(gx.x / w, gx.y), vec2(gy.x / w, gy.y));
}
// the train at train coordinate X and height y, premultiplied. soft = take the smeared copies
vec4 train(float X, float y, float soft) {
  if (X < ${e(d)}) return vec4(0.0);
  float v = (y - ${e(h)}) / ${e(g-h)};
  float c = X - ${e(D)};
  float k = floor(c / ${e(F)}), r = c - k * ${e(F)};
  // the head comes out of the dark: nothing to make out before the steel side (only the headlight, drawn apart)
  if (X < ${e(d+1.4)}) return vec4(${y}, 1.0) * smoothstep(${e(d)}, ${e(d+.5)}, X) * step(0.0, v) * step(v, 1.0);
  if (r >= ${e(4*u)}) return part(endm, (r - ${e(4*u)}) / ${e(_)}, v, ${e(_)});
  float m = floor(r / ${e(u)}), l = r - m * ${e(u)};
  if (l >= ${e(x)}) {
    float u = (l - ${e(x)}) / ${e(b)};
    return soft > 0.5 ? texture2D(winS, vec2(u, v)) : part(win, u, v, ${e(b)});
  }
  float u = l / ${e(x)};
  // number and flag: one door of each car has them
  vec2 pq = vec2((l - ${e(122/c)}) / ${e(468/c)}, (y - 1.266) / 0.539);
  bool plated = m == 1.0 && pq.x > 0.0 && pq.x < 1.0 && pq.y > 0.0 && pq.y < 1.0;
  if (soft > 0.5) {
    vec4 s = texture2D(bodyS, vec2(u, v));
    if (plated) { vec4 d = texture2D(plate, pq, 2.0); s = d + s * (1.0 - d.a); }
    return s;
  }
  bool mine = k == 0.0 && m == 1.0;
  float x = l - ${e(B)};                    // from the middle of this door
  vec4 col = part(body, u, v, ${e(x)});
  if (plated) {
    vec4 d = textureGrad(plate, pq, gx / vec2(${e(468/c)}, 1.0), gy / vec2(${e(468/c)}, 1.0));
    col = d + col * (1.0 - d.a);
  }
  if (col.a < 0.999 && abs(x) < 0.64 && y < 1.92) {
    float a = mine ? uOpen : 0.0;
    float lv = (y + 0.007) / ${e(1591/c)};
    vec4 leaf = vec4(0.0);
    if (x < -a) leaf = part(leafL, (x + a + ${e(526/c)}) / ${e(526/c)}, lv, ${e(526/c)});
    else if (x >= a) leaf = part(leafR, (x - a) / ${e(526/c)}, lv, ${e(526/c)});
    col += leaf * (1.0 - col.a);
  }
  // the notice, taped to the steel right of the door
  if (mine) {
    vec2 q = vec2(x - 0.99, y - 1.36);
    q = vec2(q.x * 0.99985 - q.y * 0.0175, q.x * 0.0175 + q.y * 0.99985) / vec2(0.39, 0.26) + 0.5;
    if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) {
      vec4 p = part(notice, q.x, q.y, 0.39);
      col = p + col * (1.0 - p.a);
    }
  }
  return col;
}
void main() {
  float X = vP.x - uOffset, y = vP.y;
  float v = 1.0 / ${e(g-h)};
  gx = vec2(dFdx(vP.x), dFdx(vP.y) * v);
  gy = vec2(dFdy(vP.x), dFdy(vP.y) * v);
  float w = smoothstep(0.02, 0.2, uBlur);
  vec4 c = vec4(0.0);
  if (w < 1.0) {
    if (uBlur > 0.003) { for (int i = 0; i < 8; i++) c += train(X + uBlur * (float(i) / 7.0 - 0.5), y, 0.0); c /= 8.0; }
    else c = train(X, y, 0.0);
  }
  if (w > 0.0) {
    vec4 s = vec4(0.0);
    for (int i = 0; i < 10; i++) s += train(X + uBlur * (float(i) / 9.0 - 0.5), y, 1.0);
    s /= 10.0;
    c = mix(c, s, w);
  }
  if (c.a < 0.004) discard;
  // the steel side comes up out of the dark
  c.rgb = mix(vec3(${y}) * c.a, c.rgb, smoothstep(${e(d+1.4)}, ${e(d+5)}, X));
  // under the edge of the roof it gets dark, at the floor too
  c.rgb *= 1.0 - 0.55 * smoothstep(2.3, 2.75, y);
  gl_FragColor = c;
}`,E=O+`
uniform sampler2D map, leaf, soft, print;
uniform float uCut;
const float X_0 = -2.5329, X_W = 6.4263, Y_0 = -0.3903, Y_H = 3.3856;
float fold(float X) { return mod(X - X_0, ${e(u)}) + X_0; }
vec4 wall(float X, float y, vec2 gx, vec2 gy) {
  float x = fold(X);
  vec4 c = textureGrad(map, vec2((x - X_0) / X_W, (y - Y_0) / Y_H), gx / vec2(X_W, Y_H), gy / vec2(X_W, Y_H));
  // where the picture starts again, it fades over from the end of the one before (it is wider than the module)
  if (x < X_0 + 0.4) c = mix(textureGrad(map, vec2((x + ${e(u)} - X_0) / X_W, (y - Y_0) / Y_H), gx / vec2(X_W, Y_H), gy / vec2(X_W, Y_H)), c, smoothstep(X_0, X_0 + 0.4, x));
  // the printed map on the paper, as on the car you step into
  vec2 m = (vec2(x, y) - vec2(${e(i.x0)}, ${e(i.y0)})) / vec2(${e(i.x1-i.x0)}, ${e(i.y1-i.y0)});
  if (m.x > 0.0 && m.x < 1.0 && m.y > 0.0 && m.y < 1.0) {
    vec4 p = textureGrad(print, m, gx / vec2(${e(i.x1-i.x0)}, ${e(i.y1-i.y0)}), gy / vec2(${e(i.x1-i.x0)}, ${e(i.y1-i.y0)}));
    c = p + c * (1.0 - p.a);
  }
  if (c.a < 0.999) {
    float u = x < 0.0157 ? (x + 0.6614) / 0.6771 : (x - 0.0157) / 0.6771, v = (y + 0.0361) / 2.0846;
    vec4 l = vec4(0.0);
    if (u >= 0.0 && u <= 1.0 && v >= 0.0 && v <= 1.0) l = textureGrad(leaf, vec2(u, v), gx / vec2(0.6771, 2.0846), gy / vec2(0.6771, 2.0846));
    c += l * (1.0 - c.a);
  }
  return c;
}
void main() {
  float X = vP.x - uOffset;
  // once the train stands, car.js shows this stretch; the sides stay lit until they have left the picture
  if (uCut > 0.5 && X > X_0 + 0.4 && X < X_0 + ${e(u)}) discard;
  float w = smoothstep(0.02, 0.2, uBlur);
  vec3 c = vec3(0.0);
  if (w < 1.0) {
    vec2 gx = vec2(dFdx(vP.x), dFdx(vP.y)), gy = vec2(dFdy(vP.x), dFdy(vP.y));
    for (int i = 0; i < 5; i++) c += mix(vec3(0.043, 0.031, 0.024), vec3(1.0), 0.0) * (1.0 - wall(X + uBlur * (float(i) / 4.0 - 0.5), vP.y, gx, gy).a) + wall(X + uBlur * (float(i) / 4.0 - 0.5), vP.y, gx, gy).rgb;
    c /= 5.0;
  }
  if (w > 0.0) {
    vec3 s = vec3(0.0);
    for (int i = 0; i < 10; i++) s += texture2D(soft, vec2((fold(X + uBlur * (float(i) / 9.0 - 0.5)) - X_0) / X_W, (vP.y - Y_0) / Y_H)).rgb;
    c = mix(c, s / 10.0, w);
  }
  c = mix(vec3(${y}), c, smoothstep(${e(d+1.4)}, ${e(d+5)}, X));
  gl_FragColor = vec4(c, 1.0) * step(${e(d+2.2)}, X);
}`,I=O+`
uniform sampler2D map;
void main() {
  float X = vP.x - uOffset;
  float d = vP.z / ${e(m)};                       // 0 at the far wall, 1 at the door
  // the speckled floor of a real car (train-19), two shifted patches blended so that no repeat shows
  vec2 uv = vec2(X, vP.z) / 0.45;
  float m = smoothstep(-0.3, 0.3, sin(X * 2.1 + vP.z * 1.3) * sin(vP.z * 3.1 - X * 0.9));
  vec3 c = mix(texture2D(map, uv).rgb, texture2D(map, uv + vec2(0.37, 0.61)).rgb, m);
  c = mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, 0.25) * vec3(0.95, 0.93, 0.9);
  c += c * vec3(0.22, 0.18, 0.12) * exp(-(d - 0.55) * (d - 0.55) * 9.0);
  // shadow along the far wall and under the seats
  c *= (0.12 + 0.88 * smoothstep(0.0, 0.42, d)) * (1.0 - 0.18 * smoothstep(0.6, 1.0, d));
  gl_FragColor = vec4(c, 1.0) * step(${e(d+2.2)}, X);
}`,j=`
uniform float uBlur;
varying vec3 vP;
void main() {
  vec2 q = vec2(position0.x / (0.55 + uBlur), position0.y / 0.3);
  float g = exp(-dot(q, q) * 3.0);
  gl_FragColor = vec4(vec3(1.0, 0.9, 0.72) * g, 0.0);
}`,M={blending:r.CustomBlending,blendSrc:r.OneFactor,blendDst:r.OneMinusSrcAlphaFactor};function ee(t){const o=new r.Group,l=new r.Group,s={uOffset:{value:0},uBlur:{value:0},uOpen:{value:0},uCut:{value:0}},v=(a,$,X={})=>new r.ShaderMaterial({vertexShader:W,fragmentShader:a,uniforms:{...s,...$},...M,...X}),n=a=>({value:a.tex}),S=(a,$,X,G,Y,R,k)=>{const H=new r.PlaneGeometry(a,$).translate(X,G,Y),P=new r.Mesh(H,R);return P.renderOrder=k,P.frustumCulled=!1,P};l.add(S(30,3.39,0,-.3903+1.6928,0,v(E,{map:n(t.inside),leaf:n(t.insideLeaf),soft:n(t.insideS),print:n(t.print)},{transparent:!0}),1));const w=new r.Mesh(new r.PlaneGeometry(30,m).rotateX(-Math.PI/2).translate(0,.001,m/2),v(I,{map:n(t.carFloor)},{transparent:!0}));w.renderOrder=2,w.frustumCulled=!1,l.add(w);const L=S(36,g-h,0,(g+h)/2,m,v(T,{body:n(t.body),win:n(t.window),endm:n(t.end),leafL:n(t.leafL),leafR:n(t.leafR),bodyS:n(t.bodyS),winS:n(t.windowS),notice:n(t.notice),plate:n(t.plate)},{transparent:!0,depthWrite:!1}),3),p=new r.Mesh(new r.PlaneGeometry(3,1.2),new r.ShaderMaterial({uniforms:{uBlur:s.uBlur},vertexShader:"varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:j.replaceAll("position0","vP"),transparent:!0,depthWrite:!1,...M}));p.position.set(0,.75,m+.05),p.renderOrder=4,p.frustumCulled=!1,o.add(l,L,p);const C=a=>a*a*a*(a*(a*6-15)+10);return{group:o,inner:l,uniforms:s,doors(a){s.uOpen.value=.625*C(Math.min(1,Math.max(0,a)))},setOffset(a){s.uOffset.value=a,p.position.x=d+.25+a,p.visible=Math.abs(p.position.x)<16},setBlur(a){s.uBlur.value=Math.min(1.5,Math.abs(a))}}}const N=`
uniform sampler2D map;
uniform float uOff, uBlur, uLit, uDoor;
varying vec3 vP;
void main() {
  float d = vP.z - ${(m+.2).toFixed(3)};      // metres from the edge, towards the stairs
  float a = mod(vP.x + 0.7, 3.28); a = (a > 1.64 ? 3.28 - a : a) / 1.64;
  float e = d;
  if (d > 0.8) { float m = mod(d - 0.8, 0.36); e = 0.8 + (m > 0.18 ? 0.36 - m : m); }
  vec3 c = textureGrad(map, vec2(a, 1.0 - e), vec2(dFdx(vP.x) / 1.64, -dFdx(vP.z)), vec2(dFdy(vP.x) / 1.64, -dFdy(vP.z))).rgb;
  float l = dot(c, vec3(0.3, 0.55, 0.15));
  c = mix(vec3(l), c, 0.85) * vec3(0.55, 0.55, 0.58);
  float x = vP.x - uOff;
  float wave = 0.5 + 0.5 * sin(x * 2.373);       // one pool of light per window and door
  float soft = clamp(uBlur * 1.4, 0.0, 1.0);
  float pool = mix(0.45 + 0.75 * wave * wave, 0.75, soft) * exp(-d * 0.85);
  c += c * vec3(1.3, 0.9, 0.5) * pool * uLit + vec3(0.04, 0.025, 0.01) * pool * uLit;
  // the open door throws its light across the edge
  float spill = exp(-pow(abs(x) / (0.62 + d * 0.3), 4.0)) * exp(-d * 0.7) * uDoor;
  c += (c * vec3(0.9, 0.72, 0.45) + vec3(0.05, 0.032, 0.012)) * spill;
  // the lamp at the foot of the stairs
  c += c * vec3(0.55, 0.47, 0.36) * exp(-(d - 3.4) * (d - 3.4) * 0.64);
  c = mix(c, vec3(${y}), smoothstep(4.5, 9.0, abs(vP.x)));
  gl_FragColor = vec4(c, 1.0);
}`;function te(t,o){const l=new r.ShaderMaterial({vertexShader:W,fragmentShader:N,...M,uniforms:{map:{value:t},uOff:{value:0},uBlur:{value:0},uLit:{value:0},uDoor:{value:0}}}),s=3.75,v=new r.Mesh(new r.PlaneGeometry(24,s).rotateX(-Math.PI/2).translate(0,0,m+.2+s/2),l);return v.renderOrder=o,v.frustumCulled=!1,v}export{f as ARRIVE,y as DARK,Z as LINE,m as WALL_Z,ee as createTrainSide,te as platform,M as premul,J as trainOffset,U as trainPictures,Q as trainSpeed};
