import*as i from"three";import{track as K,ease as U,seg as N,mix as S,clamp as X}from"../core/kit.js";const W=6371e3,m=Math.PI/180,q=4.5,M=11.5,V={lat:40.78551,lon:-73.96451},$=28.5,R={lat0:40.7825,head:208.5,cx:-20,cy:950,w:2200,h:3900},ge=[40.7825,-73.9655],de=[43.6532,-79.3832],xe=[28.6139,77.209],E=t=>Math.atanh(Math.sin(t*m))/m,C=Math.cos(R.lat0*m)*W*m;function oe(t,o){const e=$*m,r=Math.cos(e)*t+Math.sin(e)*o,u=-Math.sin(e)*t+Math.cos(e)*o,c=E(V.lat)+u/C;return[Math.atan(Math.sinh(c*m))/m,V.lon+r/C]}function I(t,o){const e=$*m,r=(o-V.lon)*C,u=(E(t)-E(V.lat))*C;return[Math.cos(e)*r-Math.sin(e)*u,Math.sin(e)*r+Math.cos(e)*u]}const _=t=>t.aspect<.8,ae=t=>_(t)?1750:1100,Z=t=>_(t)?t.w*1750/900:Math.max(t.w/1440,t.h/900)*1209;function ue(t){const o=_(t);return{r:o?t.w*.455:Math.min(t.h*.62,t.w*.4),cy:t.h*(o?.56:.7)}}const j=[{at:I(40.7717,-73.9748),from:.25,to:1.6},{at:I(40.7759,-73.9718),from:1.9,to:3.3},{at:I(40.7808,-73.9667),from:3.6,to:5},{at:I(40.78546,-73.96199),from:5.3,to:6.7}];let Q=null;function ne(){if(Q)return Q;const t=[[q,j[0].at[0]]],o=[[q,j[0].at[1]-150]];return j.forEach((e,r)=>{const u=q+e.from+(r?0:.1),c=q+e.to-.1;t.push([u,e.at[0]],[c,e.at[0]]),o.push([u,e.at[1]-45],[c,e.at[1]+45])}),t.push([M,j[3].at[0]]),o.push([M,j[3].at[1]+150],[M+.6,j[3].at[1]+260]),Q={x:K(t),y:K(o)}}const re=K([[q,Math.log10(950)],[4.8,Math.log10(1065)],[5.3,Math.log10(1100)],[M-.4,Math.log10(1180)],[M+.5,3.36],[M+1.05,4.2],[M+1.6,5.1],[M+2.1,5.76],[M+2.55,6.1],[M+2.95,6.78],[M+3.35,7.16],[M+3.75,7.36],[M+4.05,7.415],[M+5,7.4216]]);function we(t,o){const e=o.w,r=o.h,u=ne(),c=Math.min(Math.max(t,q),M+.6),[y,G]=oe(u.x(c),u.y(c)),J=_(o)?S(1,ae(o)/1100,1-U.soft(N(t-M,.4,2.2))):1,l={W:e,H:r,cx:e/2,cy:r/2,head:$,pitch:-90,lat:y,lon:G,h:Math.pow(10,re(Math.max(t,q)))*J,f:Z(o),soft:0,grade:1,sunLat:12,sunLon:-60},h=t-M;if(h>0){const v=X((l.h-3e3)/119e4),w=U.soft(v)*.5+v*.5;l.lat=S(l.lat,42.2,w),l.lon=S(l.lon,_(o)?-76.7:-75.6,w);const f=U.io(N(h,2.75,4.15));l.lat=S(l.lat,52,f),l.lon=S(l.lon,5,f);const B=ue(o),n=1+26e6/W,d=B.r*Math.sqrt(n*n-1),x=U.soft(N(h,2.4,4.1)),p=Z(o)*(_(o)?S(1,.66,U.soft(N(h,.5,2))):1);l.f=Math.exp(S(Math.log(p),Math.log(d),x)),l.cy=S(r/2,B.cy,U.soft(N(h,2.6,4.1)))}return l}const Y=(t,o)=>[Math.cos(t*m)*Math.cos(o*m),Math.cos(t*m)*Math.sin(o*m),Math.sin(t*m)],A=(t,o)=>t[0]*o[0]+t[1]*o[1]+t[2]*o[2];function ee(t){const o=t.head*m,e=t.pitch*m,r=[Math.sin(o)*Math.cos(e),Math.cos(o)*Math.cos(e),Math.sin(e)],u=[Math.cos(o),-Math.sin(o),0],c=[u[1]*r[2]-u[2]*r[1],u[2]*r[0]-u[0]*r[2],u[0]*r[1]-u[1]*r[0]];return{fwd:r,right:u,up:c}}function ye(t){const o=ee(t),e=Y(t.lat,t.lon),r=[-Math.sin(t.lon*m),Math.cos(t.lon*m),0],u=[e[1]*r[2]-e[2]*r[1],e[2]*r[0]-e[0]*r[2],e[0]*r[1]-e[1]*r[0]],c=e.map(y=>y*(W+t.h));return(y,G,J=0)=>{const l=Y(y,G).map(x=>x*(W+J)),h=[l[0]-c[0],l[1]-c[1],l[2]-c[2]],v=[A(h,r),A(h,u),A(h,e)],w=A(v,o.fwd);if(w<=1)return null;const f=Math.hypot(...h),B=h.map(x=>x/f),n=A(c,B),d=n*n-(A(c,c)-W*W);return d>0&&-n-Math.sqrt(d)<f-3e3?null:[t.cx+t.f*A(v,o.right)/w,t.cy-t.f*A(v,o.up)/w,1]}}const ce={park:["park","park-pa"],parkB:[null,"park-pb"],geo0:["geo0","geo0-p"],geo1:["geo1","geo1-p"],geo1m:["geo1m","geo1m-p"],geo2:["geo2","geo2-p"],geo2n:["geo2n","geo2n-p"],geo0c:["geo0c",null],geo3:["geo3","geo3-p"],geo3n:["geo3n","geo3n-p"],geo4:["geo4","geo4-p"]};function be(t,o,e){const r={};for(const u of e){const c=ce[u][o.phone?1:0];if(!c)continue;const y=u==="geo3"||u==="geo3n"||u==="geo4";r[u]=t.tex(`img/earth/${c}.webp`,y?{mips:!1,repeat:!0}:{aniso:8})}return r}const se={geo1m:[-76.640625,38.82259097617712,-71.3671875,42.8115217450979,!0],geo2n:[-88,33,-62,52],geo0:[-74.0399980545044,40.695005116621786,-73.90000820159912,40.88499950747489,!0],geo1:[-74.70085144042969,40.20169046802996,-73.25889587402344,41.2940593140985,!0],geo2:[-85,35.25,-67,48.75,!1],geo0c:[-74.01,40.745,-73.93,40.815,!0],geo3:[-180,-90,180,90,!1]},ie="varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }",le=`
precision highp float;
#define D2R 0.017453292519943295
varying vec2 vU;
uniform vec4 uJm, uJn;
uniform vec2 uBm, uBn;
uniform float uOnm;
uniform sampler2D t1m;
uniform sampler2D tParkA, tParkB, t0, t1, t2, t2n, t3, t3n, t4;
uniform vec3 uCam;                 // f, cx, cy (css px)
uniform vec2 uView, uPhi;          // view size; sin, cos of the latitude under the camera
uniform vec3 uRight, uUp, uFwd, uSun;
uniform float uH, uSoft, uGlobe, uTone, uAtm, uCloud, uLow, uSplit, uNightDetail, uNightSoft, uWarm;
uniform vec4 uJp, uJ0, uJ1, uJ2, uJ3;      // how uv changes with (dlon, dY) per level
uniform vec2 uBp, uB0, uB1, uB2, uB3, uCloudShift;
uniform vec4 uOn;                  // park, geo0, geo1, geo2
uniform float uOn2n, uOn3, uOn4, uOn0c, uGlow;
uniform sampler2D t0c;
uniform vec4 uJc;
uniform vec2 uBc;
uniform vec3 uParkGain, uGroundGain;
uniform float uSat;

float edge(vec2 uv, vec2 f) {
  vec2 a = smoothstep(vec2(0.), f, uv) * smoothstep(vec2(0.), f, 1. - uv);
  return a.x * a.y;
}
// every level is laid down in the colours of the near (USGS) pictures; the NASA ones are converted to match,
// and high up the whole composite is turned back at once, so no level can ever differ from its neighbour
const vec3 LG = vec3(1.38, 1.39, 1.40), LO = vec3(.121, .120, .170), WO = vec3(.086, .035, -.071);
vec3 toNear(vec3 c) {
  float water = clamp((c.b - c.r + .063) / .3, 0., 1.);   // linear, so a shore pixel stays between land and sea
  return mix(c * LG + LO, c + WO, water);
}
vec3 toFar(vec3 c) {
  float water = clamp((c.b - c.r) / .078, 0., 1.);
  return max(mix((c - LO) / LG, c - WO, water), 0.);
}

void main() {
  vec2 px = vec2(vU.x * uView.x, (1. - vU.y) * uView.y);
  vec2 sc = vec2(px.x - uCam.y, uCam.z - px.y) / uCam.x;
  vec3 d = normalize(uRight * sc.x + uUp * sc.y + uFwd);      // east, north, up
  float Rr = ${W.toFixed(1)};
  float b = (Rr + uH) * d.z, c = uH * (2. * Rr + uH), disc = b * b - c;
  bool hit = disc > 0. && b < 0.;
  float tt = c / (-b + sqrt(max(disc, 0.)));
  // for pixels past the edge of the globe: the nearest point of the limb, so derivatives stay calm
  if (!hit) tt = -b;
  vec3 q = vec3(0., 0., uH) + tt * d;
  if (!hit) { vec3 cq = q + vec3(0., 0., Rr); q = normalize(cq) * Rr - vec3(0., 0., Rr); }
  float e = q.x, n = q.y, u = q.z;
  // position on the sphere relative to the point under the camera
  float x = (Rr + u) * uPhi.y - n * uPhi.x, xp = sqrt(x * x + e * e);
  float ex = x > 0. ? e * e / (xp + x) : xp - x;
  float z = (Rr + u) * uPhi.x + n * uPhi.y;
  float sdp = (n - uPhi.x * ex) / Rr, cdp = (xp * uPhi.y + z * uPhi.x) / Rr;
  float dp = atan(sdp, cdp);
  float dl = atan(e, x);
  float sphi = sin(dp) * uPhi.y + cos(dp) * uPhi.x;
  float dsin = 2. * (uPhi.y * cos(dp * .5) - uPhi.x * sin(dp * .5)) * sin(dp * .5);
  float dm = atanh(clamp(dsin / (1. - sphi * uPhi.x), -.999999, .999999));
  vec2 gp = vec2(dl, dp) / D2R;            // degrees: lon, lat
  vec2 gm = vec2(gp.x, dm / D2R);          // degrees: lon, mercator
  vec2 px1 = dFdx(gp), py1 = dFdy(gp), mx1 = dFdx(gm), my1 = dFdy(gm);
  // the seam behind the globe is not a real jump
  if (abs(px1.x) > 180.) px1.x -= sign(px1.x) * 360.;
  if (abs(py1.x) > 180.) py1.x -= sign(py1.x) * 360.;
  float blur = 1. + uSoft * .85;
  mx1 *= blur; my1 *= blur;

  vec3 nrm = (q + vec3(0., 0., Rr)) / Rr;
  float mu = dot(nrm, uSun);
  float day = smoothstep(-.11, .15, mu);

  // ---- whole earth
  mat2 J;
  vec3 col = vec3(.05, .09, .16), night = vec3(0.);
  vec2 uv3 = uB3 + vec2(uJ3.x, uJ3.w) * gp;
  if (uOn3 > 0.) {
    vec2 gx = vec2(uJ3.x, uJ3.w) * px1, gy = vec2(uJ3.x, uJ3.w) * py1;
    col = textureGrad(t3, uv3, gx, gy).rgb;
    if (day < 1.) night = textureGrad(t3n, uv3, gx, gy).rgb;
  }
  float w2 = 0.;
  vec3 raw = col;                  // the same composite in the NASA pictures' own colours, for high up
  if (uOn2n > 0. && day < 1.) {
    vec2 uv = uBn + vec2(uJn.x, uJn.w) * gp;
    float a = edge(uv, vec2(.07, .07)) * uOn2n;
    if (a > 0.) { night = mix(night, textureGrad(t2n, uv, vec2(uJn.x, uJn.w) * px1, vec2(uJn.x, uJn.w) * py1).rgb, a); w2 = a; }
  }
  if (uOn.w > 0.) {
    vec2 uv = uB2 + vec2(uJ2.x, uJ2.w) * gp;
    vec2 gx = vec2(uJ2.x, uJ2.w) * px1, gy = vec2(uJ2.x, uJ2.w) * py1;
    float a = edge(uv, vec2(.1, .1));
    if (a > 0.) {
      if (uOn.w > 0.) { col = mix(col, textureGrad(t2, uv, gx, gy).rgb, a * uOn.w); raw = col; }
    }
  }
  if (w2 <= 0. && uOn.w <= 0.) raw = col;
  col = toNear(col);
  // ---- New York region, Manhattan, the park
  float urban = 0., uw = 0.;
  if (uOnm > 0.) {
    // the North-east from the USGS tiles, between the region and the NASA picture; already in the near colours
    vec2 uv = uBm + vec2(uJm.x, uJm.w) * gm;
    float a = edge(uv, vec2(.14, .14)) * uOnm;
    if (a > 0.) { vec3 s = textureGrad(t1m, uv, vec2(uJm.x, uJm.w) * mx1, vec2(uJm.x, uJm.w) * my1).rgb; col = mix(col, s, a); raw = mix(raw, toFar(s), a); }
  }
  if (uOn.z > 0.) {
    vec2 uv = uB1 + vec2(uJ1.x, uJ1.w) * gm;
    float a = edge(uv, vec2(.24, .24)) * uOn.z;
    if (a > 0.) {
      vec3 s = textureGrad(t1, uv, vec2(uJ1.x, uJ1.w) * mx1, vec2(uJ1.x, uJ1.w) * my1).rgb;
      col = mix(col, s, a); raw = mix(raw, toFar(s), a);
      float lum = dot(s, vec3(.3, .55, .15)), green = s.g - max(s.r, s.b);
      urban = smoothstep(.25, .62, lum) * (1. - smoothstep(.0, .045, green));
      uw = a;
    }
  }
  if (uOn.y > 0.) {
    vec2 uv = uB0 + vec2(uJ0.x, uJ0.w) * gm;
    float a = edge(uv, vec2(.07, .045)) * uOn.y;
    if (a > 0.) { vec3 s = textureGrad(t0, uv, vec2(uJ0.x, uJ0.w) * mx1, vec2(uJ0.x, uJ0.w) * my1).rgb; col = mix(col, s, a); raw = mix(raw, toFar(s), a); }
  }
  if (uOn0c > 0.) {
    // Manhattan round the park, finer than the whole-island picture
    vec2 uv = uBc + vec2(uJc.x, uJc.w) * gm;
    float a = edge(uv, vec2(.12, .1)) * uOn0c;
    if (a > 0.) { vec3 s = textureGrad(t0c, uv, vec2(uJc.x, uJc.w) * mx1, vec2(uJc.x, uJc.w) * my1).rgb; col = mix(col, s, a); raw = mix(raw, toFar(s), a); }
  }
  if (uOn.x > 0.) {
    mat2 Jp = mat2(uJp.x, uJp.z, uJp.y, uJp.w);
    vec2 uv = uBp + Jp * gm;
    float a = edge(uv, vec2(.09, .045)) * uOn.x;
    if (a > 0.) {
      vec2 gx = Jp * mx1, gy = Jp * my1;
      vec3 s;
      if (uSplit < .5) s = textureGrad(tParkA, uv, gx, gy).rgb;
      else {
        vec2 k = vec2(1., 1. / .505);
        s = uv.y > .5 ? textureGrad(tParkA, (uv - vec2(0., .495)) * k, gx * k, gy * k).rgb : textureGrad(tParkB, uv * k, gx * k, gy * k).rgb;
      }
      col = mix(col, s * uParkGain, a);
    }
  }
  col = mix(raw, col, uTone);
  // the grade of the near pictures (warm and dark under the photo, clear while the story is told)
  col = mix(vec3(dot(col, vec3(.2126, .7152, .0722))), col, mix(1., uSat, uLow)) * mix(vec3(1.), uGroundGain, uLow);
  // right after the photo of the park the roofs keep its warm light (js/scenes/over.js), green and water stay as they are
  col *= mix(vec3(1.), vec3(1.24, 1.12, .88), uWarm * smoothstep(-.015, .035, col.r - col.g));

  // ---- light
  vec3 lit = col;
  if (uGlobe > 0.) {
    float m = max(mu, 0.);
    vec3 g = pow(max(col, 0.), vec3(mix(1., .86, uGlobe))) * mix(1., .34 + m, uGlobe) * mix(vec3(1.), vec3(1.02, 1., 1.02), uGlobe);
    g *= 1. + vec3(.75, .22, -.1) * (1. - smoothstep(0., .3, mu)) * uGlobe;
    lit = g;
  }
  // the warm band along the shadow line
  lit *= 1. + vec3(.35, .02, -.2) * (1. - smoothstep(0., .34, mu)) * (1. - uGlobe) * step(.001, 1. - smoothstep(0., .34, mu));
  if (day < 1.) {
    vec3 lamps = max(night - 6. / 255., 0.);
    // the night pictures carry their ground in a violet blue: below lamp strength it becomes a quiet blue grey
    lamps = mix(vec3(dot(lamps, vec3(.2126, .7152, .0722))) * vec3(.62, .72, .88), lamps, smoothstep(.16, .42, lamps.r));
    // from orbit the night picture as it is; closer, its light is shared out over the real streets and roofs of the day picture
    // the source burns its big cities white: curve them down and keep the warmth of street lamps
    vec3 city = mix(lamps * 1.55, pow(lamps, vec3(1.45)) * vec3(1.22, 1.02, .74), uNightSoft);
    city *= uGlow;
    float wd = uNightDetail * max(uw, 0.);
    // the source's lamps, broken up by where the streets and roofs really are
    if (wd > 0.) city *= mix(1., .3 + 1.25 * urban, wd);
    vec3 stone = mix(vec3(dot(col, vec3(.2126, .7152, .0722))), col, .15);
    vec3 dark = city + vec3(4., 6., 11.) / 255. + stone * vec3(.052, .064, .085) * (1. - uGlobe * .5);
    // twilight loses its colour first, so tan ground never turns lilac
    vec3 dusk = mix(vec3(dot(lit, vec3(.2126, .7152, .0722))) * vec3(.93, 1., 1.12), lit, smoothstep(.35, 1., day));
    lit = mix(dark, dusk, day);
  }
  // ---- clouds
  if (uOn4 > 0. && uCloud > 0.) {
    vec2 k = vec2(uJ3.x, uJ3.w);
    float a = textureGrad(t4, uv3 + uCloudShift, k * px1, k * py1).r;
    a = smoothstep(.08, .95, a) * uCloud;
    vec3 cc = mix(vec3(.028, .036, .058), vec3(.93, .94, .97) * (.3 + .8 * max(mu, 0.)) * (1. + vec3(.5, .08, -.12) * (1. - smoothstep(0., .3, mu))), day);
    lit = mix(lit, cc, a);
  }
  // ---- the air
  float ra = smoothstep(-.32, .25, mu);
  float face = clamp(-dot(nrm, d), 0., 1.);
  lit += pow(1. - face, 4.2) * vec3(70., 130., 230.) / 255. * (ra * .85 + .05) * uAtm;
  // only slanting looks have air in the way: straight down stays clear
  float haze = (1. - exp(-max(tt - uH * 1.15, 0.) / 42000.)) * (1. - uAtm);
  lit = mix(lit, vec3(.62, .71, .80), haze * .8);
  if (!hit) {
    float cb = max((Rr + uH) * (Rr + uH) - b * b, 0.);
    float m = sqrt(cb) / Rr - 1.;
    vec3 P = normalize(vec3(0., 0., uH + Rr) - b * d);
    float rr = smoothstep(-.35, .3, dot(P, uSun));
    vec3 space = vec3(7., 10., 20.) / 255. + exp(-max(m, 0.) * 105.) * (rr * .95 + .045) * vec3(80., 150., 255.) / 255.;
    lit = mix(vec3(.66, .75, .86), space, uAtm);
  }
  // one pixel of softness at the edge of the globe
  lit += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
  gl_FragColor = vec4(lit, 1.);
}`;function Me(t,o){const e={},r=["uH","uSoft","uGlobe","uTone","uAtm","uCloud","uLow","uSplit","uNightDetail","uNightSoft","uOn0c","uOnm","uOn2n","uOn3","uOn4","uSat","uGlow","uWarm"];for(const n of r)e[n]={value:0};for(const n of["uView","uPhi","uBp","uB0","uB1","uB2","uB3","uBc","uBm","uBn","uCloudShift"])e[n]={value:new i.Vector2};for(const n of["uCam","uRight","uUp","uFwd","uSun","uParkGain","uGroundGain"])e[n]={value:new i.Vector3};for(const n of["uJp","uJ0","uJ1","uJ2","uJ3","uJc","uJm","uJn","uOn"])e[n]={value:new i.Vector4};const u=Object.values(o)[0].tex,c=n=>({value:o[n]?o[n].tex:u});Object.assign(e,{tParkA:c("park"),tParkB:c(o.parkB?"parkB":"park"),t0:c("geo0"),t1:c("geo1"),t1m:c("geo1m"),t0c:c("geo0c"),t2:c("geo2"),t2n:c("geo2n"),t3:c("geo3"),t3n:c("geo3n"),t4:c("geo4")});const y=new i.ShaderMaterial({uniforms:e,vertexShader:ie,fragmentShader:le,depthTest:!1,depthWrite:!1}),G=new i.Mesh(new i.PlaneGeometry(2,2),y);G.frustumCulled=!1;const J=new i.Scene,l=new i.OrthographicCamera(-1,1,1,-1,0,1);J.add(G),e.uSplit.value=o.parkB?1:0;const h=R.head*m,v=[Math.cos(h),-Math.sin(h)],w=[Math.sin(h),Math.cos(h)];e.uJp.value.set(v[0]*C/R.w,v[1]*C/R.w,w[0]*C/R.h,w[1]*C/R.h);const f=(n,d,x,p,a)=>{const[P,D,s,g,k]=se[n],b=k?E:H=>H;e[d].value.set(1/(s-P),0,0,1/(b(g)-b(D))),e[x].value.set((a-P)/(s-P),(b(p)-b(D))/(b(g)-b(D)))};function B(n,d={}){const x=ee(n);e.uView.value.set(t.w,t.h),e.uCam.value.set(n.f,n.cx,n.cy),e.uRight.value.fromArray(x.right),e.uUp.value.fromArray(x.up),e.uFwd.value.fromArray(x.fwd),e.uPhi.value.set(Math.sin(n.lat*m),Math.cos(n.lat*m)),e.uH.value=n.h;const p=n.lat,a=(n.lon+540)%360-180,P=(a-V.lon)*C,D=(E(p)-E(V.lat))*C;e.uBp.value.set(.5+(v[0]*P+v[1]*D-R.cx)/R.w,.5+(w[0]*P+w[1]*D-R.cy)/R.h),f("geo0","uJ0","uB0",p,a),f("geo0c","uJc","uBc",p,a),f("geo1","uJ1","uB1",p,a),f("geo2","uJ2","uB2",p,a),f("geo3","uJ3","uB3",p,a),f("geo1m","uJm","uBm",p,a),f("geo2n","uJn","uBn",p,a);const s=Y(n.sunLat,n.sunLon),g=Y(p,a),k=[-Math.sin(a*m),Math.cos(a*m),0],b=[-Math.sin(p*m)*Math.cos(a*m),-Math.sin(p*m)*Math.sin(a*m),Math.cos(p*m)];e.uSun.value.set(A(s,k),A(s,b),A(s,g));const H=Math.log10(n.h),O=(F,z)=>1-U.soft(N(H,F,z)),T=(F,z)=>U.soft(N(H,F,z));e.uOn.value.set(o.park?O(3.95,4.45):0,o.geo0?O(4.75,5.15):0,o.geo1?O(5.6,6.2):0,o.geo2?O(6.75,7.1):0),e.uOnm.value=o.geo1m?O(6,6.55):0,e.uOn0c.value=o.geo0c?O(4.3,4.75):0,e.uOn2n.value=o.geo2n?O(6.3,6.85):0,e.uOn3.value=o.geo3?1:0,e.uOn4.value=o.geo4?1:0,e.uGlobe.value=T(5.6,6.9),e.uTone.value=O(5,6.1),e.uAtm.value=T(4.9,6.1),e.uCloud.value=.5*T(5.3,6.4),e.uNightDetail.value=O(5.6,6.3),e.uNightSoft.value=O(6.2,7),e.uGlow.value=n.glow??1,e.uCloudShift.value.set((d.drift??0)*.0016,0),e.uSoft.value=d.soft??0,e.uLow.value=O(3.9,4.6),e.uWarm.value=d.warm??0;const L=n.grade??1;e.uSat.value=S(1.04,1.12,L),e.uGroundGain.value.set(S(.86,1.02,L),S(.82,1.02,L),S(.7,1.02,L)),e.uParkGain.value.set(1,1,1)}return{scene:J,camera:l,set:B,draw:n=>n.render(J,l),dispose(){G.geometry.dispose(),y.dispose(),J.clear()}}}const he=`
attribute vec4 aL;   // side, length along the line (px), alpha, unused
varying vec4 vL;
void main() { vL = aL; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,me=`
uniform vec3 uColor; uniform float uHead, uW, uHalo, uOpacity;
varying vec4 vL;
void main() {
  float d = abs(vL.x), core = 1. - smoothstep(uW * .5 - .6, uW * .5 + .6, d);
  float soft = exp(-d * d / (uW * uW * 2.6)) * .34 * uHalo;
  float k = vL.z * uOpacity * clamp((uHead - vL.y) / 2. + 1., 0., 1.);
  float a = (core + soft * (1. - core)) * k;
  if (a < .003) discard;
  // the tip of a line being drawn is a little brighter
  vec3 c = uColor + vec3(.25, .2, .12) * smoothstep(uHead - 40., uHead, vL.y) * step(uHead, 1e8);
  gl_FragColor = vec4(c * a, a);
}`,te={transparent:!0,depthTest:!1,depthWrite:!1,side:i.DoubleSide,blending:i.CustomBlending,blendSrc:i.OneFactor,blendDst:i.OneMinusSrcAlphaFactor};function Je(t,{color:o=16738893,width:e=3,halo:r=1}={}){const u=new i.BufferGeometry,c=new Float32Array(t*6),y=new Float32Array(t*8),G=[];for(let w=0;w<t-1;w++){const f=w*2;G.push(f,f+1,f+2,f+1,f+3,f+2)}u.setIndex(G),u.setAttribute("position",new i.BufferAttribute(c,3).setUsage(i.DynamicDrawUsage)),u.setAttribute("aL",new i.BufferAttribute(y,4).setUsage(i.DynamicDrawUsage));const J=new i.Color(o),l=new i.ShaderMaterial({vertexShader:he,fragmentShader:me,...te,uniforms:{uColor:{value:new i.Vector3(J.r,J.g,J.b)},uHead:{value:1e9},uW:{value:e},uHalo:{value:r},uOpacity:{value:1}}}),h=new i.Mesh(u,l);h.frustumCulled=!1;function v(w,f=1,B=1){const n=l.uniforms.uW.value*3;let d=0,x=0,p=null;const a=[];for(const s of w)if(s)x+=p?Math.hypot(s[0]-p[0],s[1]-p[1]):0,a.push([s[0],s[1],s[2]??1,x]),p=s;else if(a.length){const g=a[a.length-1];g[2]&&a.push([g[0],g[1],0,g[3]]),p=null}for(let s=1;s<a.length;s++)a[s-1][2]===0&&a[s][2]>0&&a[s][3]===a[s-1][3]&&(a.splice(s,0,[a[s][0],a[s][1],0,a[s][3]]),s++);for(let s=0;s<a.length&&d<t;s++,d++){const g=a[s];let k=s,b=s;for(;k>0&&Math.hypot(g[0]-a[k][0],g[1]-a[k][1])<1.5;)k--;for(;b<a.length-1&&Math.hypot(g[0]-a[b][0],g[1]-a[b][1])<1.5;)b++;let H=a[b][0]-a[k][0],O=a[b][1]-a[k][1];const T=Math.hypot(H,O)||1;H/=T,O/=T;for(let L=0;L<2;L++){const F=d*2+L,z=L?n:-n;c[F*3]=g[0]-O*z,c[F*3+1]=g[1]+H*z,y[F*4]=z,y[F*4+1]=g[3],y[F*4+2]=g[2]}}u.setDrawRange(0,Math.max(0,d-1)*6),u.attributes.position.needsUpdate=u.attributes.aL.needsUpdate=!0;const P=f*x;if(l.uniforms.uHead.value=f>=1?1e9:P,l.uniforms.uOpacity.value=B,h.visible=f>0&&B>0&&d>1,!h.visible)return null;for(let s=1;s<a.length;s++)if(a[s][3]>=P){const g=a[s-1],k=a[s],b=(P-g[3])/(k[3]-g[3]||1);return[S(g[0],k[0],b),S(g[1],k[1],b),k[2]]}const D=a[a.length-1];return[D[0],D[1],D[2]]}return{mesh:h,set:v,width:w=>{l.uniforms.uW.value=w},dispose(){u.dispose(),l.dispose()}}}const ve=`
attribute vec4 aD;   // corner x, corner y, alpha, radius
varying vec4 vD;
void main() { vD = aD; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fe=`
uniform vec3 uColor;
varying vec4 vD;
void main() {
  float d = length(vD.xy) * 3.4;          // in core radii
  float core = 1. - smoothstep(1. - 1.2 / vD.w, 1. + 1.2 / vD.w, d);
  float soft = exp(-d * d * .42) * .5;
  float a = (core + soft * (1. - core)) * vD.z;
  if (a < .003) discard;
  gl_FragColor = vec4(uColor * a, a);
}`;function ke(t,{color:o=16767392}={}){const e=new i.BufferGeometry,r=new Float32Array(t*12),u=new Float32Array(t*16),c=[];for(let h=0;h<t;h++){const v=h*4;c.push(v,v+1,v+2,v+2,v+1,v+3)}e.setIndex(c),e.setAttribute("position",new i.BufferAttribute(r,3).setUsage(i.DynamicDrawUsage)),e.setAttribute("aD",new i.BufferAttribute(u,4).setUsage(i.DynamicDrawUsage));const y=new i.Color(o),G=new i.ShaderMaterial({vertexShader:ve,fragmentShader:fe,...te,uniforms:{uColor:{value:new i.Vector3(y.r,y.g,y.b)}}}),J=new i.Mesh(e,G);J.frustumCulled=!1;function l(h){let v=0;for(const[w,f,B,n]of h)if(!(!(n>0)||v>=t)){for(let d=0;d<4;d++){const x=v*4+d,p=d&1?1:-1,a=d&2?1:-1;r[x*3]=w+p*B*3.4,r[x*3+1]=f+a*B*3.4,u[x*4]=p,u[x*4+1]=a,u[x*4+2]=n,u[x*4+3]=B}v++}e.setDrawRange(0,v*6),e.attributes.position.needsUpdate=e.attributes.aD.needsUpdate=!0,J.visible=v>0}return{mesh:J,set:l,dispose(){e.dispose(),G.dispose()}}}function Oe(t){const o=new i.Scene,e=new i.OrthographicCamera(0,t.w,0,t.h,-1,1);return{scene:o,camera:e,resize:()=>{e.right=t.w,e.bottom=t.h,e.updateProjectionMatrix()},draw:u=>u.render(o,e)}}export{V as CAM,j as CHAPTERS,m as D,xe as DELHI,M as LIFE,ge as NY,W as R,q as STORY,de as TORONTO,$ as UP,ee as basis,X as clamp,ke as createDots,Me as createEarth,Oe as createOverlay,Je as createStroke,be as earthHandles,we as flight,ue as globeFrame,oe as ground,I as local,_ as phoneLike,ye as projector,Z as storyF,ae as storyHeight};
