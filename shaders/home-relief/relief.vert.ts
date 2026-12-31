export default /* glsl */ `
#define GLSLIFY 1
#define SCROLL_EXTRUDE_NOISE_SIZE 7.77
#define SCROLL_EXTRUDE_SPEED 2.0
#define SCROLL_EXTRUDE_MASK vec2(-1.0, 1.0)
#define SCROLL_EXTRUDE_STRENGTH 1.02

uniform sampler2D tFlow;
uniform sampler2D tMaskNoise;
uniform float uTime;
uniform float uAspect;
uniform float uScreenScroll;
uniform float uScrollSpeed;
uniform float uFastScroll;
uniform float uOpacity;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPos;
varying vec3 vEye;

float circularIn(float t) {
  return 1.0 - sqrt(max(0.0, 1.0 - t * t));
}

vec2 getFastScrollNoise(float time, vec2 screenUv, sampler2D noiseTexture, vec4 params) {
  float speed = params.x;
  float noiseSize = params.y;
  vec2 mask = params.zw;
  float t = time * speed;
  vec2 uvFastScrollNoise = screenUv / noiseSize + t * 0.007;
  vec2 uvFastScrollNoise2 = screenUv / noiseSize - t * 0.007;
  vec3 fastScrollNoise = texture2D(noiseTexture, uvFastScrollNoise).rgb;
  vec3 fastScrollNoise2 = texture2D(noiseTexture, uvFastScrollNoise2).rgb;
  fastScrollNoise = (fastScrollNoise + fastScrollNoise2) / 2.0;

  vec3 colorDot = vec3(sin(vec3(t, t + 1.047, t + 2.094)));
  float colorAvg = (abs(colorDot.r) + abs(colorDot.g) + abs(colorDot.b)) / 3.0;
  colorDot /= max(colorAvg, 0.0001);

  vec3 colorDot2 = vec3(sin(vec3(t + 1.047, t + 2.094, t)));
  float colorAvg2 = (abs(colorDot2.r) + abs(colorDot2.g) + abs(colorDot2.b)) / 3.0;
  colorDot2 /= max(colorAvg2, 0.0001);

  vec3 n = fastScrollNoise - 0.5;
  float nLen = max(length(n), 0.0001);
  n /= nLen;

  float fastScrollExtrude = smoothstep(mask.x, mask.y, dot(n, colorDot));
  float fastScrollExtrude2 = smoothstep(mask.x, mask.y, dot(n, colorDot2));
  return vec2(circularIn(clamp(fastScrollExtrude, 0.0, 1.0)), circularIn(clamp(fastScrollExtrude2, 0.0, 1.0)));
}

void main() {
  vUv = uv;
  vPos = position;
  vNormal = normalize(normalMatrix * normal);

  vec4 pos = vec4(position, 1.0);
  vec4 ndc = projectionMatrix * modelViewMatrix * pos;
  vec2 uvScreen = (ndc.xy / ndc.w + 1.0) / 2.0;
  vec4 flow = texture2D(tFlow, uvScreen);
  float extrude = mix(flow.b, flow.a, 0.5);

  vec2 fastScrollNoise = getFastScrollNoise(
    uTime,
    uvScreen + vec2(0.0, -uScreenScroll),
    tMaskNoise,
    vec4(SCROLL_EXTRUDE_SPEED, SCROLL_EXTRUDE_NOISE_SIZE, SCROLL_EXTRUDE_MASK)
  );
  float fastScrollExtrude = fastScrollNoise.r * SCROLL_EXTRUDE_STRENGTH;
  extrude = mix(extrude, fastScrollExtrude, uFastScroll) * uOpacity;

  pos.z *= mix(0.05, 1.0, extrude);
  pos.xy *= 1.004;

  vec4 mPos = modelMatrix * pos;
  vec4 mvPos = viewMatrix * mPos;
  vEye = (modelMatrix * vec4(position, 1.0)).xyz - cameraPosition;
  gl_Position = projectionMatrix * mvPos;
}
`;
