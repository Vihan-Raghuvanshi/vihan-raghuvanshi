import*as a from"three";import{seg as T,ease as U,photo as V}from"../core/kit.js";import{at as O}from"../core/trip.js";import{cityPose as ne,shiftLens as ie,addCityKeys as le,eye as ce}from"../world/city.js";import{createFacade as me,facadeTextures as fe}from"../world/facade.js";const y=1800,G=1160,Y=1016,K=1.6,de=16.5,ve=[1908,1003,2084,1185],N=[["far",400,[870,300,1440,1024]],["tow-l",160,[430,-130,1082,1035]],["tow-r",160,[1196,-150,1660,1035]],["striped",75,[240,-70,700,1054]],["glass70",70,[1478,-290,1860,1057]],["cabs",55,[966,987,1114,1076]],["wall-lf"],["steam",40,[1290,955,1450,1075]],["wall-l"],["wall-r"],["car-l4",36,[879,996,1012,1105]],["car-r3",29,[1558,1002,1799,1133]],["car-l3",29,[812,992,975,1125]],["car-l2",24.5,[749,989,941,1144]],["walkers",24,[222,992,604,1143]],["car-r2",23,[1662,1e3,1895,1153]],["car-l1",19.5,[648,986,880,1173]],["light-r",18.5,[1621,424,2429,626]],["car-r1",18.2,[1799,1e3,2084,1185]],["post1",17.56,[652,1076,692,1189]],["post3",16.55,[787,1073,825,1199]],["woman",15.65,[1080,962,1220,1205]],["light-l",14.5,[-34,65,544,535]],["post2",14.19,[667,1090,709,1228]],["post0",12.1,[313,1102,355,1263]]],$={"wall-l":{side:-1,z0:20,z1:42,y0:-.3,y1:36},"wall-lf":{side:-1,z0:42,z1:92,y0:-.3,y1:15},"wall-r":{side:1,z0:19,z1:48.5,y0:-.3,y1:34}},pe=["ground","asphalt","pavement"],ue=[[0,0,0,0],[2.2,1.2,3.5,0],[3.6,2.5,6,0],[4.8,6,9.8,-.14],[5.6,9,13.3,-.24],[6.4,10.2,17,0]];let J=!1;function he(){J||(J=!0,le(()=>{const z=O("street");return[...ue.map(([b,f,w,E])=>[z+b,{x:f,d:977-w,y:1.6,hy:.635,yaw:E}]),[z+7.4,{x:10.2,d:954,yaw:0}]]}))}const ye=`
varying vec3 vW;
void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,we=`
uniform sampler2D map;
uniform vec4 uRect;
uniform float uOpacity;
varying vec3 vW;
void main() {
  float z = max(-vW.z, 0.1);
  vec2 p = vec2(1160.0 + 1800.0 * vW.x / z, 1016.0 - 1800.0 * (vW.y - 1.6) / z);
  vec2 uv = (p - uRect.xy) / (uRect.zw - uRect.xy);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) discard;
  gl_FragColor = texture2D(map, vec2(uv.x, 1.0 - uv.y)) * uOpacity;
}`,xe=`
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
  vec3 col = texture2D(map, vec2(clamp(u, 0.0, 1.0), 1.0 - clamp(v, 0.0, 1.0))).rgb;
  float inside = smoothstep(-0.04, -0.012, u) * smoothstep(1.04, 1.012, u) * smoothstep(1.07, 0.99, v);
  float away = max(length(vW - uEye), 1.0);
  float closer = smoothstep(1.15, 2.6, z / away);
  float g = patchAt(vec2(X, z) / 1.6);
  // closer than the photo is sharp: only its broad light stays (nothing is dragged into streaks), with real grain
  if (closer > 0.0) col = mix(col, textureGrad(map, vec2(clamp(u, 0.0, 1.0), 1.0 - clamp(v, 0.0, 1.0)), vec2(0.07, 0.0), vec2(0.0, 0.16)).rgb * 0.7 * (1.0 + g * 1.1) + vec3(0.022, 0.028, 0.042), closer);
  float own = 1.0 - inside;
  if (own > 0.0) {
    // wet and dry in broad soft patches, the grain of the road, worn lane lines
    float wet = patchAt(vec2(X / 7.0, z / 19.0) + 7.3);
    vec3 road = vec3(0.105, 0.125, 0.175) * (1.0 + g * 0.45) * (1.0 + wet * 0.8);
    // wet asphalt takes more of the sky the flatter it is seen
    road = mix(road, vec3(0.19, 0.23, 0.34), smoothstep(25.0, 220.0, z));
    float dash = smoothstep(0.0, 0.08, fract(z / 9.0)) * smoothstep(0.42, 0.34, fract(z / 9.0));
    float paint = (line(X, -3.6) + line(X, 3.7)) * dash * 0.8 + line(X, -7.3) * 0.5 + line(X, 7.4) * 0.5;
    road = mix(road, vec3(0.34, 0.37, 0.44), clamp(paint * (0.6 + g), 0.0, 0.75));
    // pavements of wet stone, paler than the road, slab joints, a kerb; darker towards the walls, never black
    float ax = abs(X), fw = fwidth(X) + 0.02;
    float walk = smoothstep(10.0 - fw, 10.0 + fw, ax);
    vec3 stone = vec3(0.19, 0.225, 0.31) * (1.0 + g * 0.35) * (1.0 + wet * 0.9);
    float joint = max(1.0 - smoothstep(0.02, 0.05 + fwidth(z), abs(fract(z / 1.6) - 0.5) * 1.6), line(ax, 13.2));
    stone *= 1.0 - 0.18 * joint * (1.0 - smoothstep(60.0, 110.0, z));
    stone = mix(stone, vec3(0.095, 0.115, 0.175) * (1.0 + g * 0.5), smoothstep(13.0, 19.0, ax));
    road = mix(road, stone, walk);
    road = mix(road, vec3(0.3, 0.34, 0.43), line(X, -9.95) * 0.8 + line(X, 9.95) * 0.8);
    road *= 1.0 - 0.45 * (line(X, -9.65) + line(X, 9.65));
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
        road += tint * (dot_ * 0.9 + glow * (0.16 + 0.1 * g));
      }
    }
    // the far end runs into the lights of the gap
    road = mix(road, mix(vec3(0.14, 0.19, 0.36), vec3(0.52, 0.42, 0.40), uWarm), smoothstep(90.0, 320.0, z) * (1.0 - smoothstep(6.0, 22.0, ax)));
    col = mix(col, road, own);
  }
  float slabs = smoothstep(9.85, 10.05, X) * smoothstep(2.0, 9.0, -uEye.z) * (1.0 - smoothstep(34.0, 50.0, z));
  if (slabs > 0.0) {
    vec2 q = vec2(X - 10.0, z) / 1.5, id = floor(q), f = fract(q), aa = fwidth(q) + 0.006;
    float joint = max(1.0 - smoothstep(0.0, aa.x + 0.008, min(f.x, 1.0 - f.x)), 1.0 - smoothstep(0.0, aa.y + 0.008, min(f.y, 1.0 - f.y)));
    float tone = hash(id).x - 0.5, fine = texture2D(uPave, hash(id + 5.0) * 0.5 + f * 0.5).r - 0.5;
    float wetness = patchAt(vec2(X / 2.6, z / 3.4) + 3.1), shine = smoothstep(-0.05, 0.3, wetness);
    vec3 stone = vec3(0.085, 0.098, 0.135) * (1.0 + tone * 0.28 + fine * 0.9) * (1.0 - shine * 0.25);
    stone += vec3(0.035, 0.05, 0.085) * shine;
    // the warm window light lies on the wet stone, strongest by the wall, broken where the stone is dry
    float lamp = exp(-(16.5 - X) / 4.6) * (0.75 + 0.25 * sin(z * 1.15) * sin(z * 0.43 + 1.0));
    stone += vec3(0.46, 0.27, 0.10) * lamp * (0.35 + 0.65 * shine + fine * 0.8);
    stone *= 1.0 - 0.5 * joint;
    stone = mix(stone, vec3(0.2, 0.22, 0.28), (1.0 - smoothstep(10.05, 10.2, X)) * 0.7);
    col = mix(col, stone, slabs);
  }
  // contact shadows: x of the car's middle, z of its back, half width
  vec3 cars[7] = vec3[7](vec3(-4.3, 19.5, 1.05), vec3(-4.3, 24.5, 1.05), vec3(-4.3, 29.0, 1.05), vec3(-4.3, 36.0, 1.05), vec3(8.45, 18.2, 1.0), vec3(8.5, 23.0, 1.0), vec3(8.5, 29.0, 1.0));
  float dark = 0.0;
  for (int i = 0; i < 7; i++) {
    vec2 d = abs(vec2(X - cars[i].x, z - cars[i].y - 2.1)) - vec2(cars[i].z - 0.3, 2.0);
    dark = max(dark, 1.0 - smoothstep(-0.1, 0.65, length(max(d, 0.0))));
  }
  // their cars are always there
  col *= 1.0 - 0.82 * dark;
  // the far end goes into the haze
  float a = 1.0 - smoothstep(300.0, 398.0, z);
  gl_FragColor = vec4(col * a, a);
}`,ge=`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`,ze=`
uniform sampler2D map;
varying vec2 vUv;
void main() {
  vec4 c = texture2D(map, vUv);                       // premultiplied
  c.rgb = mix(vec3(0.075, 0.105, 0.22) * c.a, c.rgb, smoothstep(0.0, 0.55, 1.3 - vUv.y));
  gl_FragColor = c;
}`;function be(z){const{load:b,view:f,calm:w,content:E,len:ke,text:v}=z;he();const p=new a.Scene,m=new a.PerspectiveCamera,Z={},k=new a.Group;p.add(k);let M={},d=null,u=null,A=null,X=null,P=null,q=null,W=0;const D=o=>E.querySelector(o),Q=D(".st-who"),F=D(".st-nums"),S=D(".st-mirror"),ee=D(".st-how"),te=[...E.querySelectorAll(".st-how li")],I=document.getElementById("top"),_={x:1.55,z:12.6,ref:9.2};let x=null,R=null;const B=new a.MeshBasicMaterial({visible:!1});function H(){if(!x)return;const o=Math.max(.75*f.w,1.125*f.h)*1.02,e=_.ref/o,t=F.offsetWidth,s=F.offsetHeight,r=S.offsetHeight;for(const[n,i,l]of[[x,s,1],[R,r,-1]])n.geometry.dispose(),n.geometry=new a.PlaneGeometry(t*e,i*e),n.position.set(f.aspect<.8?1.15:_.x,l*i*e/2,-_.z),n.scale.y=l,n.updateMatrixWorld()}const h=o=>M[o].tex;function C(o,e,[t,s,r,n]){const i=e/y,l=new a.Mesh(new a.PlaneGeometry((r-t)*i,(n-s)*i),V({map:h(o),alpha:!0}));return l.position.set(((t+r)/2-G)*i,K+(Y-(s+n)/2)*i,-e),l}function oe(o){const e=$[o],t=new a.Mesh(new a.PlaneGeometry(e.z1-e.z0,e.y1-e.y0),V({map:h(o),alpha:!0}));return t.rotation.y=-e.side*Math.PI/2,t.position.set(e.side*de,(e.y0+e.y1)/2,-(e.z0+e.z1)/2),t}const j=(o,e,t)=>new a.ShaderMaterial({vertexShader:ye,fragmentShader:o,uniforms:e,transparent:!0,blending:a.CustomBlending,blendSrc:a.OneFactor,blendDst:a.OneMinusSrcAlphaFactor,...t}),ae=(o,e,t,s,r,n)=>{const i=new a.Mesh(new a.PlaneGeometry(e-o,s-t).rotateX(-Math.PI/2),n);return i.position.set((o+e)/2,r,-(t+s)/2),i};function se(){let o=0;const e=t=>(t.renderOrder=o++,t.material.depthTest=!1,t.material.depthWrite=!1,t.material.transparent=!0,t.frustumCulled=!1,k.add(t),t);u=j(xe,{map:{value:h("ground")},uGrain:{value:h("asphalt")},uPave:{value:h("pavement")},uEye:{value:new a.Vector3},uWarm:{value:0}}),e(ae(-60,60,-4,400,0,u));for(const[t,s,r]of N)if(t==="far"){const[n,i,l,c]=r,g=s/y,re=j(ze,{map:{value:h(t)}},{vertexShader:ge}),L=new a.Mesh(new a.PlaneGeometry((l-n)*g,(c-i)*g),re);L.position.set(((n+l)/2-G)*g,K+(Y-(i+c)/2)*g,-s),e(L)}else if($[t])e(oe(t));else if(t==="car-r1"){const n=(1912-G)*s/y,i=y*n/(1808-G),l=new a.Mesh(new a.PlaneGeometry(i-s,2.3).rotateY(-Math.PI/2),j(we,{map:{value:h(t)},uRect:{value:new a.Vector4(...r)},uOpacity:{value:1}},{side:a.DoubleSide}));l.position.set(n,1,-(s+i)/2),e(l),X=l;const c=C(t,s,r),g=C("car-r1b",s,ve);e(g),A=c,c.material.uniforms.uRect.value.set((1912-r[0])/(r[2]-r[0]),0,(r[2]-1912)/(r[2]-r[0]),1),c.geometry.dispose(),c.geometry=new a.PlaneGeometry((r[2]-1912)*s/y,(r[3]-r[1])*s/y),c.position.x=((1912+r[2])/2-G)*s/y,e(c)}else{const n=e(C(t,s,r));t==="steam"&&(d={mesh:n,x:n.position.x,y:n.position.y})}P=me(q,1e3),p.add(P.mesh),x=new a.Mesh(new a.PlaneGeometry(1,1),B),R=new a.Mesh(new a.PlaneGeometry(1,1),B)}return{z:20,lead:2.8,tail:1.6,get idle(){return!0},group(){M={};const o={alpha:!0,aniso:8};for(const e of["car-r1b",...N.map(t=>t[0])])M[e]=b.tex(`img/street/${e}.webp`,o);for(const e of pe)M[e]=b.tex(`img/street/${e}.webp`,{aniso:8});return q=fe(b,f),[...Object.values(M),...Object.values(q)]},ready(){return se(),v.cue(Q,.12,1.42),v.cue(F,1.4,2.72,{fade:.24}),v.cue(S,1.4,2.72,{fade:.24}),v.pin(F,x,m),v.pin(S,R,m),v.cue(ee,2.74,4.45,{y:0}),te.forEach((o,e)=>v.cue(o,2.76+e*.26,4.45)),H(),z.compile(p,m)},resize(){H()},frame(o,e){const t=e.s,s=ne(f,t,Z),r=ce(t,s),n=w?0:e.mouse.x,i=w?0:e.mouse.y;m.position.set(r.x+n*.04,r.y,r.z),m.rotation.set(s.pitch,s.yaw,0,"YXZ"),ie(m,f,s.f,s.hy+i*.002,.3),m.updateMatrixWorld(),u&&u.uniforms.uEye.value.copy(m.position);const l=U.soft(T(t,O("street")-1.3,O("street")-.2));if(k.visible=t>O("street")-1.2,P?.set(t,w?0:e.v,f),A&&(A.material.uniforms.uOpacity.value=1-U.soft(T(m.position.x,3.2,4.6))),X){const c=1-U.soft(T(m.position.x,3.2,4.6));X.material.uniforms.uOpacity.value=c,X.visible=c>0}u&&(u.uniforms.uWarm.value=l),d&&(W=w?0:e.time,d.mesh.position.x=d.x+Math.sin(W*.5)*.22+Math.sin(W*.83)*.08,d.mesh.position.y=d.y+Math.sin(W*.37+1)*.1,d.mesh.material.uniforms.uOpacity.value=.75+.2*Math.sin(W*.61)),I&&(o>-.7||P?.overHeader)&&(I.dataset.tone="paper")},draw(o){o.render(p,m)},free(){p.traverse(o=>{o.geometry?.dispose(),o.material?.dispose()}),k.clear(),P=null,p.remove(...p.children.filter(o=>o!==k)),x?.geometry.dispose(),R?.geometry.dispose(),x=R=d=u=null,A=X=null}}}export{be as default};
