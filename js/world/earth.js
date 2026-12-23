import*as i from"three";import{track as W,ease as A,seg as D,mix as k,clamp as K}from"../core/kit.js";const T=6371e3,h=Math.PI/180,Q=4.5,S=11.5,J={lat:40.78551,lon:-73.96451,h:629,head:206.2,pitch:-12.54,f:2153.92,w:2400,ph:1601},F={lat0:40.7825,head:206.2,cx:-20,cy:950,w:2200,h:3900},we=[40.7825,-73.9655],ye=[43.6532,-79.3832],be=[28.6139,77.209],E=t=>Math.atanh(Math.sin(t*h))/h,H=Math.cos(F.lat0*h)*T*h;function oe(t,o){const e=J.head*h,s=Math.cos(e)*t+Math.sin(e)*o,n=-Math.sin(e)*t+Math.cos(e)*o,a=E(J.lat)+n/H;return[Math.atan(Math.sinh(a*h))/h,J.lon+s/H]}function I(t,o){const e=J.head*h,s=(o-J.lon)*H,n=(E(t)-E(J.lat))*H;return[Math.cos(e)*s-Math.sin(e)*n,Math.sin(e)*s+Math.cos(e)*n]}const _=t=>t.aspect<.8,ae=t=>_(t)?1750:1100,X=t=>_(t)?t.w*1750/900:Math.max(t.w/1440,t.h/900)*1209,Z=t=>Math.max(t.w/J.w,t.h/J.ph)*J.f*1.06;function ue(t){const o=_(t);return{r:o?t.w*.455:Math.min(t.h*.62,t.w*.4),cy:t.h*(o?.56:.7)}}const j=[{at:I(40.78546,-73.96199),from:.25,to:1.6},{at:I(40.7808,-73.9667),from:1.9,to:3.3},{at:I(40.7759,-73.9718),from:3.6,to:5},{at:I(40.7717,-73.9748),from:5.3,to:6.7}];let $=null;function ne(){if($)return $;const t=[[3.85,0]],o=[[3.85,0]];return j.forEach((e,s)=>{const n=Q+e.from+(s?0:.1),a=Q+e.to-.1;t.push([n,e.at[0]],[a,e.at[0]]),o.push([n,e.at[1]-45],[a,e.at[1]+45])}),t.push([S,j[3].at[0]]),o.push([S,j[3].at[1]+150],[S+.6,j[3].at[1]+260]),$={x:W(t),y:W(o)}}const re=W([[3.4,Math.log10(J.h)],[3.8,Math.log10(660)],[4.3,Math.log10(900)],[4.8,Math.log10(1065)],[5.3,Math.log10(1100)],[S-.4,Math.log10(1180)],[S+.5,3.36],[S+1.05,4.2],[S+1.6,5.1],[S+2.1,5.76],[S+2.55,6.1],[S+2.95,6.78],[S+3.35,7.16],[S+3.75,7.36],[S+4.05,7.415],[S+5,7.4216]]);function Me(t,o){const e=_(o),s=o.w,n=o.h,a={W:s,H:n,cx:s/2,cy:n/2,head:J.head,pitch:J.pitch,lat:J.lat,lon:J.lon,h:J.h,f:Z(o),soft:0},b=A.io(D(t,3.35,4.65));if(a.pitch=k(J.pitch,-90,b),a.f=Math.exp(k(Math.log(Z(o)),Math.log(X(o)),A.soft(D(t,3.4,4.8)))),a.yaw=(e?ie(t):se(t))*(1-A.soft(D(t,3.2,3.9))),a.head+=a.yaw,t>3.4){const g=A.soft(D(t,3.8,5.2));a.h=Math.pow(10,re(t))*(e?k(1,ae(o)/1100,g*(1-A.soft(D(t-S,.4,2.2)))):1)}if(t>3.85){const g=ne(),d=Math.min(t,S+.6),[f,l]=oe(g.x(d),g.y(d));a.lat=f,a.lon=l}const w=t-S;if(w>0){const g=K((a.h-3e3)/119e4),d=A.soft(g)*.5+g*.5;a.lat=k(a.lat,42.2,d),a.lon=k(a.lon,_(o)?-76.7:-75.6,d);const f=A.io(D(w,2.75,4.15));a.lat=k(a.lat,52,f),a.lon=k(a.lon,5,f),a.head=k(J.head,360,A.io(D(w,.2,2.5)));const l=ue(o),x=1+26e6/T,p=l.r*Math.sqrt(x*x-1),P=A.soft(D(w,2.4,4.1)),r=X(o)*(_(o)?k(1,.66,A.soft(D(w,.5,2))):1);a.f=Math.exp(k(Math.log(r),Math.log(p),P)),a.cy=k(n/2,l.cy,A.soft(D(w,2.6,4.1)))}return a.grade=A.soft(D(t,3.6,4.2)),a.sunLat=12,a.sunLon=ce(K(w,1,2.45))-4*D(w,2.45,5),a}const ce=W([[.5,-60],[1,-60],[1.55,-148],[2.15,-180],[2.45,-210],[3,-210]]),se=W([[0,-1.2],[1.2,-1.2],[2.3,.4],[3.4,1.2],[4,0]]),ie=W([[0,13],[1.25,13],[1.6,11],[2,0],[2.4,-12],[2.75,-16],[3.25,-3],[3.6,0]]),Y=(t,o)=>[Math.cos(t*h)*Math.cos(o*h),Math.cos(t*h)*Math.sin(o*h),Math.sin(t*h)],R=(t,o)=>t[0]*o[0]+t[1]*o[1]+t[2]*o[2];function ee(t){const o=t.head*h,e=t.pitch*h,s=[Math.sin(o)*Math.cos(e),Math.cos(o)*Math.cos(e),Math.sin(e)],n=[Math.cos(o),-Math.sin(o),0],a=[n[1]*s[2]-n[2]*s[1],n[2]*s[0]-n[0]*s[2],n[0]*s[1]-n[1]*s[0]];return{fwd:s,right:n,up:a}}function Je(t){const o=ee(t),e=Y(t.lat,t.lon),s=[-Math.sin(t.lon*h),Math.cos(t.lon*h),0],n=[e[1]*s[2]-e[2]*s[1],e[2]*s[0]-e[0]*s[2],e[0]*s[1]-e[1]*s[0]],a=e.map(b=>b*(T+t.h));return(b,w,g=0)=>{const d=Y(b,w).map(y=>y*(T+g)),f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],l=[R(f,s),R(f,n),R(f,e)],x=R(l,o.fwd);if(x<=1)return null;const p=Math.hypot(...f),P=f.map(y=>y/p),r=R(a,P),M=r*r-(R(a,a)-T*T);return M>0&&-r-Math.sqrt(M)<p-3e3?null:[t.cx+t.f*R(l,o.right)/x,t.cy-t.f*R(l,o.up)/x,1]}}const le={park:["park","park-pa"],parkB:[null,"park-pb"],geo0:["geo0","geo0-p"],geo1:["geo1","geo1-p"],geo1m:["geo1m","geo1m-p"],geo2:["geo2","geo2-p"],geo2n:["geo2n","geo2n-p"],geo0c:["geo0c",null],geo3:["geo3","geo3-p"],geo3n:["geo3n","geo3n-p"],geo4:["geo4","geo4-p"]};function Oe(t,o,e){const s={};for(const n of e){const a=le[n][o.phone?1:0];if(!a)continue;const b=n==="geo3"||n==="geo3n"||n==="geo4";s[n]=t.tex(`img/earth/${a}.webp`,b?{mips:!1,repeat:!0}:{aniso:8})}return s}const he={geo1m:[-76.640625,38.82259097617712,-71.3671875,42.8115217450979,!0],geo2n:[-88,33,-62,52],geo0:[-74.0399980545044,40.695005116621786,-73.90000820159912,40.88499950747489,!0],geo1:[-74.70085144042969,40.20169046802996,-73.25889587402344,41.2940593140985,!0],geo2:[-85,35.25,-67,48.75,!1],geo0c:[-74.01,40.745,-73.93,40.815,!0],geo3:[-180,-90,180,90,!1]},fe="varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }",pe=`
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
uniform float uH, uSoft, uGlobe, uTone, uAtm, uCloud, uLow, uSplit, uNightDetail, uNightSoft;
uniform vec4 uJp, uJ0, uJ1, uJ2, uJ3;      // how uv changes with (dlon, dY) per level
uniform vec2 uBp, uB0, uB1, uB2, uB3, uCloudShift;
uniform vec4 uOn;                  // park, geo0, geo1, geo2
uniform float uOn2n, uOn3, uOn4, uOn0c;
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
  float Rr = ${T.toFixed(1)};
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
}`;function ke(t,o){const e={},s=["uH","uSoft","uGlobe","uTone","uAtm","uCloud","uLow","uSplit","uNightDetail","uNightSoft","uOn0c","uOnm","uOn2n","uOn3","uOn4","uSat"];for(const r of s)e[r]={value:0};for(const r of["uView","uPhi","uBp","uB0","uB1","uB2","uB3","uBc","uBm","uBn","uCloudShift"])e[r]={value:new i.Vector2};for(const r of["uCam","uRight","uUp","uFwd","uSun","uParkGain","uGroundGain"])e[r]={value:new i.Vector3};for(const r of["uJp","uJ0","uJ1","uJ2","uJ3","uJc","uJm","uJn","uOn"])e[r]={value:new i.Vector4};const n=Object.values(o)[0].tex,a=r=>({value:o[r]?o[r].tex:n});Object.assign(e,{tParkA:a("park"),tParkB:a(o.parkB?"parkB":"park"),t0:a("geo0"),t1:a("geo1"),t1m:a("geo1m"),t0c:a("geo0c"),t2:a("geo2"),t2n:a("geo2n"),t3:a("geo3"),t3n:a("geo3n"),t4:a("geo4")});const b=new i.ShaderMaterial({uniforms:e,vertexShader:fe,fragmentShader:pe,depthTest:!1,depthWrite:!1}),w=new i.Mesh(new i.PlaneGeometry(2,2),b);w.frustumCulled=!1;const g=new i.Scene,d=new i.OrthographicCamera(-1,1,1,-1,0,1);g.add(w),e.uSplit.value=o.parkB?1:0;const f=F.head*h,l=[Math.cos(f),-Math.sin(f)],x=[Math.sin(f),Math.cos(f)];e.uJp.value.set(l[0]*H/F.w,l[1]*H/F.w,x[0]*H/F.h,x[1]*H/F.h);const p=(r,M,y,v,u)=>{const[C,L,c,m,B]=he[r],O=B?E:N=>N;e[M].value.set(1/(c-C),0,0,1/(O(m)-O(L))),e[y].value.set((u-C)/(c-C),(O(v)-O(L))/(O(m)-O(L)))};function P(r,M={}){const y=ee(r);e.uView.value.set(t.w,t.h),e.uCam.value.set(r.f,r.cx,r.cy),e.uRight.value.fromArray(y.right),e.uUp.value.fromArray(y.up),e.uFwd.value.fromArray(y.fwd),e.uPhi.value.set(Math.sin(r.lat*h),Math.cos(r.lat*h)),e.uH.value=r.h;const v=r.lat,u=(r.lon+540)%360-180,C=(u-J.lon)*H,L=(E(v)-E(J.lat))*H;e.uBp.value.set(.5+(l[0]*C+l[1]*L-F.cx)/F.w,.5+(x[0]*C+x[1]*L-F.cy)/F.h),p("geo0","uJ0","uB0",v,u),p("geo0c","uJc","uBc",v,u),p("geo1","uJ1","uB1",v,u),p("geo2","uJ2","uB2",v,u),p("geo3","uJ3","uB3",v,u),p("geo1m","uJm","uBm",v,u),p("geo2n","uJn","uBn",v,u);const c=Y(r.sunLat,r.sunLon),m=Y(v,u),B=[-Math.sin(u*h),Math.cos(u*h),0],O=[-Math.sin(v*h)*Math.cos(u*h),-Math.sin(v*h)*Math.sin(u*h),Math.cos(v*h)];e.uSun.value.set(R(c,B),R(c,O),R(c,m));const N=Math.log10(r.h),G=(z,q)=>1-A.soft(D(N,z,q)),V=(z,q)=>A.soft(D(N,z,q));e.uOn.value.set(o.park?G(3.95,4.45):0,o.geo0?G(4.75,5.15):0,o.geo1?G(5.6,6.2):0,o.geo2?G(6.75,7.1):0),e.uOnm.value=o.geo1m?G(6,6.55):0,e.uOn0c.value=o.geo0c?G(4.3,4.75):0,e.uOn2n.value=o.geo2n?G(6.3,6.85):0,e.uOn3.value=o.geo3?1:0,e.uOn4.value=o.geo4?1:0,e.uGlobe.value=V(5.6,6.9),e.uTone.value=G(5,6.1),e.uAtm.value=V(4.9,6.1),e.uCloud.value=.5*V(5.3,6.4),e.uNightDetail.value=G(5.6,6.3),e.uNightSoft.value=G(6.2,7),e.uCloudShift.value.set((M.drift??0)*.0016,0),e.uSoft.value=M.soft??0,e.uLow.value=G(3.9,4.6);const U=r.grade??1;e.uSat.value=k(1.04,1.12,U),e.uGroundGain.value.set(k(.86,1.02,U),k(.82,1.02,U),k(.7,1.02,U)),e.uParkGain.value.set(1,1,1)}return{scene:g,camera:d,set:P,draw:r=>r.render(g,d),dispose(){w.geometry.dispose(),b.dispose(),g.clear()}}}const ve=`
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
}`,te={transparent:!0,depthTest:!1,depthWrite:!1,side:i.DoubleSide,blending:i.CustomBlending,blendSrc:i.OneFactor,blendDst:i.OneMinusSrcAlphaFactor};function Se(t,{color:o=16738893,width:e=3,halo:s=1}={}){const n=new i.BufferGeometry,a=new Float32Array(t*6),b=new Float32Array(t*8),w=[];for(let x=0;x<t-1;x++){const p=x*2;w.push(p,p+1,p+2,p+1,p+3,p+2)}n.setIndex(w),n.setAttribute("position",new i.BufferAttribute(a,3).setUsage(i.DynamicDrawUsage)),n.setAttribute("aL",new i.BufferAttribute(b,4).setUsage(i.DynamicDrawUsage));const g=new i.Color(o),d=new i.ShaderMaterial({vertexShader:ve,fragmentShader:me,...te,uniforms:{uColor:{value:new i.Vector3(g.r,g.g,g.b)},uHead:{value:1e9},uW:{value:e},uHalo:{value:s},uOpacity:{value:1}}}),f=new i.Mesh(n,d);f.frustumCulled=!1;function l(x,p=1,P=1){const r=d.uniforms.uW.value*3;let M=0,y=0,v=null;const u=[];for(const c of x)if(c)y+=v?Math.hypot(c[0]-v[0],c[1]-v[1]):0,u.push([c[0],c[1],c[2]??1,y]),v=c;else if(u.length){const m=u[u.length-1];m[2]&&u.push([m[0],m[1],0,m[3]]),v=null}for(let c=1;c<u.length;c++)u[c-1][2]===0&&u[c][2]>0&&u[c][3]===u[c-1][3]&&(u.splice(c,0,[u[c][0],u[c][1],0,u[c][3]]),c++);for(let c=0;c<u.length&&M<t;c++,M++){const m=u[c];let B=c,O=c;for(;B>0&&Math.hypot(m[0]-u[B][0],m[1]-u[B][1])<1.5;)B--;for(;O<u.length-1&&Math.hypot(m[0]-u[O][0],m[1]-u[O][1])<1.5;)O++;let N=u[O][0]-u[B][0],G=u[O][1]-u[B][1];const V=Math.hypot(N,G)||1;N/=V,G/=V;for(let U=0;U<2;U++){const z=M*2+U,q=U?r:-r;a[z*3]=m[0]-G*q,a[z*3+1]=m[1]+N*q,b[z*4]=q,b[z*4+1]=m[3],b[z*4+2]=m[2]}}n.setDrawRange(0,Math.max(0,M-1)*6),n.attributes.position.needsUpdate=n.attributes.aL.needsUpdate=!0;const C=p*y;if(d.uniforms.uHead.value=p>=1?1e9:C,d.uniforms.uOpacity.value=P,f.visible=p>0&&P>0&&M>1,!f.visible)return null;for(let c=1;c<u.length;c++)if(u[c][3]>=C){const m=u[c-1],B=u[c],O=(C-m[3])/(B[3]-m[3]||1);return[k(m[0],B[0],O),k(m[1],B[1],O),B[2]]}const L=u[u.length-1];return[L[0],L[1],L[2]]}return{mesh:f,set:l,width:x=>{d.uniforms.uW.value=x},dispose(){n.dispose(),d.dispose()}}}const ge=`
attribute vec4 aD;   // corner x, corner y, alpha, radius
varying vec4 vD;
void main() { vD = aD; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,de=`
uniform vec3 uColor;
varying vec4 vD;
void main() {
  float d = length(vD.xy) * 3.4;          // in core radii
  float core = 1. - smoothstep(1. - 1.2 / vD.w, 1. + 1.2 / vD.w, d);
  float soft = exp(-d * d * .42) * .5;
  float a = (core + soft * (1. - core)) * vD.z;
  if (a < .003) discard;
  gl_FragColor = vec4(uColor * a, a);
}`;function Be(t,{color:o=16767392}={}){const e=new i.BufferGeometry,s=new Float32Array(t*12),n=new Float32Array(t*16),a=[];for(let f=0;f<t;f++){const l=f*4;a.push(l,l+1,l+2,l+2,l+1,l+3)}e.setIndex(a),e.setAttribute("position",new i.BufferAttribute(s,3).setUsage(i.DynamicDrawUsage)),e.setAttribute("aD",new i.BufferAttribute(n,4).setUsage(i.DynamicDrawUsage));const b=new i.Color(o),w=new i.ShaderMaterial({vertexShader:ge,fragmentShader:de,...te,uniforms:{uColor:{value:new i.Vector3(b.r,b.g,b.b)}}}),g=new i.Mesh(e,w);g.frustumCulled=!1;function d(f){let l=0;for(const[x,p,P,r]of f)if(!(!(r>0)||l>=t)){for(let M=0;M<4;M++){const y=l*4+M,v=M&1?1:-1,u=M&2?1:-1;s[y*3]=x+v*P*3.4,s[y*3+1]=p+u*P*3.4,n[y*4]=v,n[y*4+1]=u,n[y*4+2]=r,n[y*4+3]=P}l++}e.setDrawRange(0,l*6),e.attributes.position.needsUpdate=e.attributes.aD.needsUpdate=!0,g.visible=l>0}return{mesh:g,set:d,dispose(){e.dispose(),w.dispose()}}}function Ge(t){const o=new i.Scene,e=new i.OrthographicCamera(0,t.w,0,t.h,-1,1);return{scene:o,camera:e,resize:()=>{e.right=t.w,e.bottom=t.h,e.updateProjectionMatrix()},draw:n=>n.render(o,e)}}export{J as CAM,j as CHAPTERS,h as D,be as DELHI,S as LIFE,we as NY,T as R,Q as STORY,ye as TORONTO,ee as basis,K as clamp,Be as createDots,ke as createEarth,Ge as createOverlay,Se as createStroke,Oe as earthHandles,Me as flight,ue as globeFrame,oe as ground,I as local,_ as phoneLike,Z as photoF,Je as projector,X as storyF,ae as storyHeight};
