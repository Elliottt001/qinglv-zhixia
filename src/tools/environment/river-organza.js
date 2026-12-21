// Water-specific shader port from references/rujuan-qianli/look.js (ORGANZA_VERT/FRAG).
// Local XY is horizontal after the parent mirror rotates; wave height is local Z.
export const organzaVertex=`#include <fog_pars_vertex>

uniform float uTime, uAmp, uFreq, uPhase, uLen, uWid;
uniform vec2 current;
varying vec3 vW; varying vec3 vN; varying vec2 vUv; varying vec2 vP;
float W(vec2 p) {
  return .6 * sin(p.x * uFreq + uTime * .6 + uPhase)
       + .8 * sin(p.x * uFreq * .37 - p.y * 1.1 + uTime * .35 + uPhase * 2.)
       + .25 * sin((p.x + p.y) * uFreq * 1.9 + uTime * .9);
}
void main() {
  vec2 p = position.xy + vec2(uLen,uWid)*.5 - vec2(current.x,-current.y)*uTime;
  float e = .05;
  float dx = (W(p + vec2(e, 0.)) - W(p - vec2(e, 0.))) / (2. * e) * uAmp;
  float dz = (W(p + vec2(0., e)) - W(p - vec2(0., e))) / (2. * e) * uAmp;
  vec4 w = modelMatrix * vec4(position + vec3(0., 0., W(p) * uAmp), 1.);
  vW = w.xyz; vN = normalize(mat3(modelMatrix) * vec3(-dx, dz, 1.)); vUv = uv; vP = p;
  vec4 mvPosition = viewMatrix * w;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
export const organzaFragment=`
uniform float uTime; uniform vec3 uLightDir, waterTint;
float hash3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float grain(vec3 w,float d){return (hash3(floor(w*48.))-.5)*.05*(1.-smoothstep(12.,50.,d));}
#include <fog_pars_fragment>
uniform vec3 uColor, uSheenCol, uSpecCol;
uniform float uOpacity, uSheen, uGlitter, uFiberAngle, uEdgeFade, uLayer;
varying vec3 vW; varying vec3 vN; varying vec2 vUv; varying vec2 vP;
void main() {
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 toCam = cameraPosition - vW; float dist = length(toCam); vec3 v = toCam / dist;
  float ndv = abs(dot(n, v));
  float sheen = pow(1. - ndv, 2.);
  float nh = max(dot(n, normalize(uLightDir + v)), 0.);
  float spec = pow(nh, 70.), broad = pow(nh, 10.);
  float ph = dot(vP, vec2(cos(uFiberAngle), sin(uFiberAngle))) * 60.;
  float fiber = mix(.5, .5 + .5 * sin(ph), 1. - smoothstep(.3, 1.2, fwidth(ph)));
  vec3 c = uColor * (.85 + .2 * fiber);
  c += uSheenCol * (sheen * .3 + broad * .15) * uSheen;
  c += uSpecCol * spec * uSheen * 1.2;
  vec2 cell = floor(vP * 9.);
  float r = hash3(vec3(cell, uLayer));
  float dot_ = 1. - smoothstep(.1, .25, length(fract(vP * 9.) - .5));
  float spark = step(1. - uGlitter * .035, r) * (.5 + .5 * sin(uTime * 2.5 + r * 60.)) * dot_ * (1. - smoothstep(8., 40., dist));
  vec3 glintColor = mix(vec3(.51,.81,.80),vec3(.43,.83,1.),1.-smoothstep(.17,.82,waterTint.r));
  c += glintColor * spark * 1.5;
  c += grain(vW, dist) * .6;
  float edge = smoothstep(0., uEdgeFade, vUv.y) * (1. - smoothstep(1. - uEdgeFade, 1., vUv.y))
             * smoothstep(0., .04, vUv.x) * (1. - smoothstep(.96, 1., vUv.x));
  float a = (uOpacity * (.85 + .15 * fiber) + sheen * .12 * uSheen + spec * .3 + spark * .8) * edge;
  gl_FragColor = vec4(c * waterTint, clamp(a, 0., 1.));
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
