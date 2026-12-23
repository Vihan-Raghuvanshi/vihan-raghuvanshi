import*as s from"three";import{look as b}from"./look.js";const y=(e,r=0,n=1)=>Math.min(n,Math.max(r,e)),F=(e,r,n)=>e+(r-e)*n,x=(e,r,n)=>y((e-r)/(n-r)),g={io:e=>e*e*e*(e*(e*6-15)+10),soft:e=>e*e*(3-2*e),in:e=>e*e*e,out:e=>1-(1-e)**3},k=(e,r,n,u,c)=>g.soft(x(e,r,n))*(1-g.soft(x(e,u,c))),A=(e,r,n,u=n)=>[[e,n],[r,u]];function d(e){const r=e.map(t=>t[0]),n=e.map(t=>t[1]),u=r.length;if(u<2)return()=>n[0];const c=[],o=[];for(let t=0;t<u-1;t++)c[t]=(n[t+1]-n[t])/(r[t+1]-r[t]);o[0]=c[0],o[u-1]=c[u-2];for(let t=1;t<u-1;t++)o[t]=c[t-1]*c[t]<=0?0:(c[t-1]+c[t])/2;for(let t=0;t<u-1;t++){if(!c[t]){o[t]=o[t+1]=0;continue}const a=o[t]/c[t],l=o[t+1]/c[t],i=Math.hypot(a,l);i>3&&(o[t]=3/i*a*c[t],o[t+1]=3/i*l*c[t])}return t=>{if(t<=r[0])return n[0]+o[0]*(t-r[0]);if(t>=r[u-1])return n[u-1]+o[u-1]*(t-r[u-1]);let a=0;for(;t>r[a+1];)a++;const l=r[a+1]-r[a],i=(t-r[a])/l,p=i*i,f=p*i;return(2*f-3*p+1)*n[a]+(f-2*p+i)*l*o[a]+(-2*f+3*p)*n[a+1]+(f-p)*l*o[a+1]}}function S(e){const r=o=>d(e.map(([t,a])=>[t,o(a)])),n=[0,1,2].map(o=>r(t=>t.p[o])),u=[0,1,2].map(o=>r(t=>t.l[o])),c=r(o=>o.fov??40);return(o,t)=>{o.position.set(n[0](t),n[1](t),n[2](t)),o.lookAt(u[0](t),u[1](t),u[2](t));const a=c(t);o.fov!==a&&(o.fov=a,o.updateProjectionMatrix())}}const w=`
attribute float qm;   // q - 1, only quad() has it
varying vec3 vUvq;
void main() {
  float q = 1.0 + qm;
  vUvq = vec3(uv * q, q);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,M=`
uniform sampler2D map, uMask;
uniform float uAlpha, uHasMask, uOpacity, uSat;
uniform vec2 uBlur;
uniform vec3 uGain;
uniform vec4 uHaze, uFeather, uRect;
varying vec3 vUvq;
void main() {
  vec2 p = vUvq.xy / vUvq.z;
  vec2 uv = uRect.xy + p * uRect.zw;
  vec4 c;
  if (uBlur.x != 0.0 || uBlur.y != 0.0) {
    c = vec4(0.0);
    for (int i = -4; i <= 4; i++) c += texture2D(map, uv + uBlur * (float(i) / 8.0));
    c /= 9.0;
  } else c = texture2D(map, uv);
  if (uAlpha < 0.5) c.a = 1.0;
  c.rgb = mix(vec3(dot(c.rgb, vec3(0.2126, 0.7152, 0.0722))), c.rgb, uSat) * uGain;
  c.rgb = mix(c.rgb, uHaze.rgb * c.a, uHaze.a);
  // feather: left, right, top, bottom
  float k = uOpacity;
  if (uFeather.x > 0.0) k *= smoothstep(0.0, uFeather.x, p.x);
  if (uFeather.y > 0.0) k *= smoothstep(0.0, uFeather.y, 1.0 - p.x);
  if (uFeather.z > 0.0) k *= smoothstep(0.0, uFeather.z, 1.0 - p.y);
  if (uFeather.w > 0.0) k *= smoothstep(0.0, uFeather.w, p.y);
  if (uHasMask > 0.5) k *= texture2D(uMask, p).r;
  gl_FragColor = c * k;
}`;function z({map:e,mask:r=null,alpha:n=!1,blur:u=[0,0],grade:c={},feather:o=[0,0,0,0],haze:t=null,side:a=s.FrontSide}={}){const l=c.gain??1,i=t??{color:b.paper,amount:0},p=new s.Color(i.color),f=!n&&!r&&o.every(m=>!m);return new s.ShaderMaterial({vertexShader:w,fragmentShader:M,side:a,uniforms:{map:{value:e},uMask:{value:r},uHasMask:{value:r?1:0},uAlpha:{value:n?1:0},uOpacity:{value:1},uBlur:{value:new s.Vector2(...u)},uSat:{value:c.sat??1},uGain:{value:new s.Vector3().fromArray(Array.isArray(l)?l:[l,l,l])},uHaze:{value:new s.Vector4(p.r,p.g,p.b,i.amount)},uFeather:{value:new s.Vector4(...o)},uRect:{value:new s.Vector4(0,0,1,1)}},transparent:!f,depthWrite:f,blending:s.CustomBlending,blendSrc:s.OneFactor,blendDst:s.OneMinusSrcAlphaFactor})}function B(e,r,n,{x:u=0,y:c=0,z:o=0,ax:t=.5,ay:a=.5}={}){const l=new s.PlaneGeometry(e,r).translate((.5-t)*e,(.5-a)*r,0),i=new s.Mesh(l,n);return i.position.set(u,c,o),i}function H(e,r,n,u,c){const o=[e,r,n,u].map(h=>new s.Vector3(...h)),t=o[2].clone().sub(o[0]),a=o[3].clone().sub(o[1]),l=o[1].clone().sub(o[0]),i=t.clone().cross(a),p=l.clone().cross(a).dot(i)/i.lengthSq(),f=l.clone().cross(t).dot(i)/i.lengthSq(),m=[1/(1-p),1/(1-f),1/p,1/f],v=new s.BufferGeometry().setFromPoints(o);return v.setAttribute("uv",new s.Float32BufferAttribute([0,1,1,1,1,0,0,0],2)),v.setAttribute("qm",new s.Float32BufferAttribute(m.map(h=>h-1),1)),v.setIndex([0,3,1,1,3,2]),new s.Mesh(v,c)}const V=(e,r,n=40)=>Math.min(1,r/e.aspect)/(2*Math.tan(n*Math.PI/360)),P=(e,r)=>e.v*r/50;export{k as bump,y as clamp,V as cover,g as ease,A as hold,F as mix,z as photo,B as plane,H as quad,x as seg,S as shot,P as shutter,d as track};
