export default /* glsl */ `
precision highp float;
#define GLSLIFY 1
#define FUME_SPEED 1.0
#define OSCILLATION_SPEED 0.35
#define OSCILLATION_STRENGTH 0.5

uniform float uLoadProgress;
uniform float uFadeProgress;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uPosition;
uniform vec3 uColor;
uniform float uWidth;
uniform float uDpr;

float cremap(float value, float start1, float stop1, float start2, float stop2) {
  float r = start2 + (stop2 - start2) * ((value - start1) / (stop1 - start1));
  return clamp(r, min(start2, stop2), max(start2, stop2));
}

float line_segment(in vec2 p, in vec2 a, in vec2 b) {
  vec2 ba = b - a;
  vec2 pa = p - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
  return length(pa - h * ba);
}

void main() {
  float alpha = 0.25;
  vec2 uv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
  float dpr = uDpr == 1.0 ? 2.0 : 1.0;
  float pixel = 1.0 / (uResolution.y * dpr);
  float width = uWidth * uLoadProgress;
  vec2 leftPoint = vec2(uPosition.x, uPosition.y);
  vec2 rightPoint = leftPoint + vec2(width, 0.0);
  float distOnLine = cremap(length(uv.x - rightPoint.x) + (uFadeProgress - 0.5) * 2.0 * width, 0.0, max(width, 0.0001), 0.0, 1.0);
  float line = line_segment(uv, leftPoint, rightPoint) - pixel;
  float blurredLine = cremap(line, 0.0, pixel * 0.8, 1.0, 0.0);
  blurredLine *= (1.0 - distOnLine);
  gl_FragColor = vec4(uColor.rgb, blurredLine * alpha * (1.0 - uFadeProgress));
}
`;
