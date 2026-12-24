import*as o from"three";import{seg as A,ease as C,photo as F}from"../core/kit.js";import{at as z}from"../core/trip.js";import{cityPose as $,shiftLens as B,addCityKeys as H,eye as V}from"../world/city.js";import{createFacade as J,facadeTextures as N}from"../world/facade.js";const U=1800,Z=1160,Q=1016,ee=1.6,te=16.5,O=[["far",400,[870,300,1440,1024]],["tow-l",160,[430,-130,1082,1035]],["tow-r",160,[1196,-150,1660,1035]],["striped",75,[240,-70,700,1054]],["glass70",70,[1478,-290,1860,1057]],["cabs",55,[966,987,1114,1076]],["wall-lf"],["steam",40,[1290,955,1450,1075]],["wall-l"],["wall-r"],["car-r3",18.62,[1607,1006,1785,1181]],["car-l4",36,[879,996,1012,1105]],["car-l3",29,[812,992,975,1125]],["car-l2",24.5,[749,989,941,1144]],["walkers",24,[222,992,604,1143]],["car-r2",18.61,[1679,1024,1853,1197]],["car-l1",19.5,[648,986,880,1173]],["car-r1",18.6,[1801,1002,2117,1258]],["light-r",18.5,[1621,424,2429,626]],["woman",15.65,[1080,962,1220,1205]],["light-l",14.5,[-34,65,544,535]]],S={"wall-l":{side:-1,z0:20,z1:42,y0:-.3,y1:36},"wall-lf":{side:-1,z0:42,z1:92,y0:-.3,y1:15},"wall-r":{side:1,z0:19,z1:48.5,y0:-.3,y1:34}},ae=["ground","asphalt","pavement"],oe=[[0,0,0,0],[2.2,1.2,3.5,0],[3.6,1.5,4.4,0],[4.35,1.6,4.7,0],[5.9,1.6,4.7,0]];let q=!1;function re(){q||(q=!0,H(()=>{const b=z("street");return oe.map(([p,c,m,X])=>[b+p,{x:c,d:977-m,y:1.6,hy:.635,yaw:X}])}))}const se=`
varying vec3 vW;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,ne=`
uniform sampler2D map, uGrain, uPave;
uniform vec3 uEye;
uniform float uWarm;
varying vec3 vW;
vec2 hash(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float patchAt(vec2 q) {
  vec2 i = floor(q), f = q - i, w = f * f * (3.0 - 2.0 * f), gx = dFdx(q) * 0.3, gy = dFdy(q) * 0.3;
  float s = 0.0, n = 0.0;
  for (int a = 0; a < 2; a++) for (int b = 0; b < 2; b++) {
    vec2 c = vec2(float(a), float(b));
    float k = (a == 1 ? w.x : 1.0 - w.x) * (b == 1 ? w.y : 1.0 - w.y);
    s += (textureGrad(uGrain, hash(i + c) * 0.4 + 0.3 + (f - c) * 0.3, gx, gy).r - 0.5) * k;
    n += k * k;
  }
  return s / sqrt(n);
}
float line(float x, float at) { return 1.0 - smoothstep(0.05, 0.16 + fwidth(x), abs(x - at)); }
void main() {
  float z = max(-vW.z, 0.1), X = vW.x;
  vec2 p = vec2(1160.0 + 1800.0 * X / z, 1016.0 + 2880.0 / z);
  float u = p.x / 2400.0, v = (p.y - 1000.0) / 600.0;
  vec4 photo = texture2D(map, vec2(clamp(u, 0.0, 1.0), 1.0 - clamp(v, 0.0, 1.0)));
  vec3 col = photo.rgb / max(photo.a, 0.004);
  float inside = smoothstep(-0.04, -0.012, u) * smoothstep(1.04, 1.012, u) * smoothstep(1.07, 0.99, v);
  float away = max(length(vW - uEye), 1.0);
  float closer = smoothstep(1.15, 2.6, z / away);
  float g = patchAt(vec2(X, z) / 1.6);
  // closer than the photo is sharp: only its broad light stays (nothing is dragged into streaks), with real grain
  if (closer > 0.0) {
    vec4 broad = textureGrad(map, vec2(clamp(u, 0.0, 1.0), 1.0 - clamp(v, 0.0, 1.0)), vec2(0.07, 0.0), vec2(0.0, 0.16));
    col = mix(col, broad.rgb / max(broad.a, 0.004) * 0.8 * (1.0 + g * 0.7) + vec3(0.03, 0.038, 0.05), closer);
  }
  // (alpha 0: a place where a car stood; road, kerb and pavement are drawn there)
  float own = max(1.0 - inside, 1.0 - photo.a);
  if (own > 0.0) {
    // wet and dry in broad soft patches, the grain of the road, worn lane lines
    float wet = patchAt(vec2(X / 7.0, z / 19.0) + 7.3);
    vec3 road = vec3(0.215, 0.25, 0.295) * (1.0 + g * 0.65) * (1.0 + wet * 0.7);
    // wet asphalt takes more of the sky the flatter it is seen
    road = mix(road, vec3(0.52, 0.54, 0.59), smoothstep(25.0, 220.0, z));
    float dash = smoothstep(0.0, 0.08, fract(z / 9.0)) * smoothstep(0.42, 0.34, fract(z / 9.0));
    float paint = (line(X, -3.6) + line(X, 3.7)) * dash * 0.8 + line(X, -7.3) * 0.5 + line(X, 7.4) * 0.5;
    road = mix(road, vec3(0.55, 0.58, 0.62), clamp(paint * (0.6 + g), 0.0, 0.75));
    // pavements of wet stone, paler than the road, slab joints, a kerb; darker towards the walls, never black
    float ax = abs(X), fw = fwidth(X) + 0.02;
    // the right kerb runs where the photo has it
    float kerb = X > 0.0 ? 9.4 : 10.0;
    float walk = smoothstep(kerb - fw, kerb + fw, ax);
    float grit = texture2D(uPave, vec2(X, z) / 3.5).r - 0.5;
    vec3 stone = vec3(0.3, 0.335, 0.38) * (1.0 + g * 0.45 + grit * 0.4) * (1.0 + wet * 0.55);
    float joint = max(1.0 - smoothstep(0.02, 0.05 + fwidth(z), abs(fract(z / 1.6) - 0.5) * 1.6), line(ax, 13.2)) * (1.0 - smoothstep(9.0, 24.0, z));
    stone *= 1.0 - 0.18 * joint * (1.0 - smoothstep(60.0, 110.0, z));
    stone = mix(stone, vec3(0.2, 0.235, 0.285) * (1.0 + g * 0.4), smoothstep(13.0, 19.0, ax));
    road = mix(road, stone, walk);
    road = mix(road, vec3(0.5, 0.53, 0.56), line(X, -9.95) * 0.8 + line(X, 9.36) * 0.8);
    road *= 1.0 - 0.35 * (line(X, -9.65) + line(X, 9.1));
    // small lights along the house fronts and the kerbs, each with its soft reflection drawn towards the eye
    for (int i = 0; i < 2; i++) {
      float side = i == 0 ? -1.0 : 1.0, cell = floor(z / 9.0 + float(i) * 0.5);
      for (int n = -1; n <= 1; n++) {
        vec2 r = hash(vec2(cell + float(n), float(i) + 3.0));
        float lz = (cell + float(n) - float(i) * 0.5 + 0.2 + 0.6 * r.x) * 9.0;
        float lx = side * (r.y > 0.45 ? 14.6 + r.x : 10.4);
        vec3 tint = r.y > 0.8 ? vec3(1.0, 0.16, 0.1) : vec3(1.0, 0.66, 0.34);
        vec2 d = vec2(X - lx, vW.z + lz);
        float dot_ = exp(-dot(d, d) * 14.0);
        float glow = exp(-d.x * d.x * 2.5 - d.y * d.y * (d.y > 0.0 ? 0.09 : 1.2));
        road += tint * (dot_ * 0.3 + glow * (0.05 + 0.03 * g));
      }
    }
    // the far end runs into the lights of the gap
    road = mix(road, mix(vec3(0.45, 0.5, 0.57), vec3(0.64, 0.6, 0.6), uWarm), smoothstep(120.0, 420.0, z) * (1.0 - smoothstep(4.0, 14.0, ax)));
    col = mix(col, road, own);
  }
  // contact shadows: x of the car's middle, z of its back, half width
  // soft shade under the cars of both kerbs (the two far ones on the right carry their own, in their pictures)
  vec3 cars[5] = vec3[5](vec3(8.2, 18.6, 1.0), vec3(-4.3, 19.5, 1.05), vec3(-4.3, 24.5, 1.05), vec3(-4.3, 29.0, 1.05), vec3(-4.3, 36.0, 1.05));
  float dark = 0.0;
  for (int i = 0; i < 5; i++) {
    vec2 d = abs(vec2(X - cars[i].x, z - cars[i].y - 2.1)) - vec2(cars[i].z - 0.3, 2.0);
    dark = max(dark, 1.0 - smoothstep(-0.1, 0.65, length(max(d, 0.0))));
  }
  // their cars are always there
  col *= 1.0 - 0.55 * dark;
  // far away the wet road takes the colour of the air, so that no line stands at its end
  col = mix(col, mix(vec3(0.45, 0.5, 0.57), vec3(0.66, 0.63, 0.63), uWarm), smoothstep(45.0, 260.0, z) * (1.0 - smoothstep(12.0, 45.0, abs(X))) * 0.85);
  // one soft warm light on the wet road from the far end, wide and weak
  col += vec3(0.09, 0.05, 0.02) * exp(-X * X / (10.0 + z * 0.6)) * smoothstep(14.0, 60.0, z) * (1.0 - smoothstep(120.0, 260.0, z));
  // the far end goes into the haze
  float a = 1.0 - smoothstep(1100.0, 1550.0, z);
  gl_FragColor = vec4(col * a, a);
}`;function le(b){const{load:p,view:c,calm:m,content:X,len:ie,text:M}=b;re();const d=new o.Scene,h=new o.PerspectiveCamera,R={},u=new o.Group;d.add(u);let v={},i=null,w=null,f=null,x=null,W=null,y=0;const P=a=>X.querySelector(a),j=P(".st-who"),D=P(".st-how"),E=document.getElementById("top"),g=a=>v[a].tex;function T(a,e,[t,r,n,s]){const l=e/U,k=new o.Mesh(new o.PlaneGeometry((n-t)*l,(s-r)*l),F({map:g(a),alpha:!0}));return k.position.set(((t+n)/2-Z)*l,ee+(Q-(r+s)/2)*l,-e),k}function _(a){const e=S[a],t=new o.Mesh(new o.PlaneGeometry(e.z1-e.z0,e.y1-e.y0),F({map:g(a),alpha:!0}));return t.rotation.y=-e.side*Math.PI/2,t.position.set(e.side*te,(e.y0+e.y1)/2,-(e.z0+e.z1)/2),t}const L=(a,e,t)=>new o.ShaderMaterial({vertexShader:se,fragmentShader:a,uniforms:e,transparent:!0,blending:o.CustomBlending,blendSrc:o.OneFactor,blendDst:o.OneMinusSrcAlphaFactor,...t}),I=(a,e,t,r,n,s)=>{const l=new o.Mesh(new o.PlaneGeometry(e-a,r-t).rotateX(-Math.PI/2),s);return l.position.set((a+e)/2,n,-(t+r)/2),l};function K(){let a=0;const e=t=>(t.renderOrder=a++,t.material.depthTest=!1,t.material.depthWrite=!1,t.material.transparent=!0,t.frustumCulled=!1,u.add(t),t);f=L(ne,{map:{value:g("ground")},uGrain:{value:g("asphalt")},uPave:{value:g("pavement")},uEye:{value:new o.Vector3},uWarm:{value:0}}),e(I(-60,60,-4,1600,0,f));for(const[t,r,n]of O)if(S[t])e(_(t));else{const s=e(T(t,r,n));t==="woman"&&(w={mesh:s,x:s.position.x}),t==="steam"&&(i={mesh:s,x:s.position.x,y:s.position.y})}x=J(W,1e3),d.add(x.mesh)}return{z:20,lead:2.8,tail:1.6,get idle(){return!0},group(){v={};const a={alpha:!0,aniso:8};for(const[e]of O)v[e]=p.tex(`img/street/${e}.webp`,a);for(const e of ae)v[e]=p.tex(`img/street/${e}.webp`,{alpha:e==="ground",aniso:8});return W=N(p,c),[...Object.values(v),...Object.values(W)]},ready(){return K(),M.cue(j,.12,2.45),M.cue(D,2.55,4.45,{y:0}),b.compile(d,h)},frame(a,e){const t=e.s,r=$(c,t,R),n=V(t,r),s=m?0:e.mouse.x,l=m?0:e.mouse.y;h.position.set(n.x+s*.04,n.y,n.z),h.rotation.set(r.pitch,r.yaw,0,"YXZ"),B(h,c,r.f,r.hy+l*.002,.3),h.updateMatrixWorld(),f&&f.uniforms.uEye.value.copy(h.position);const k=C.soft(A(t,z("street")-1.3,z("street")-.2));if(u.visible=t>z("street")-1.2,x?.set(t,m?0:e.v,c),f&&(f.uniforms.uWarm.value=k),w){const[G,Y]=c.aspect<1?[2.3,6]:[4.05,5.3];w.mesh.position.x=w.x+G+(Y-G)*C.io(A(t-z("street"),1.6,3.4))}i&&(y=m?0:e.time,i.mesh.position.x=i.x+Math.sin(y*.5)*.22+Math.sin(y*.83)*.08,i.mesh.position.y=i.y+Math.sin(y*.37+1)*.1,i.mesh.material.uniforms.uOpacity.value=.75+.2*Math.sin(y*.61)),E&&(a>-.7||x?.overHeader)&&(E.dataset.tone="paper")},draw(a){a.render(d,h)},free(){d.traverse(a=>{a.geometry?.dispose(),a.material?.dispose()}),u.clear(),x=null,d.remove(...d.children.filter(a=>a!==u)),i=w=f=null}}}export{le as default};
