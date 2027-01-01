export default /* glsl */ `
precision highp float;
#define GLSLIFY 1
#ifndef PI
#define PI 3.1416
#endif

varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform sampler2D tMaskNoise;
uniform float uMaskTransition;
uniform float uNoiseScale;
uniform vec2 uNoiseOffset;

vec2 rotateUV(vec2 uv, float rotation) {
  float mid = 0.5;
  return vec2(
    cos(rotation) * (uv.x - mid) + sin(rotation) * (uv.y - mid) + mid,
    cos(rotation) * (uv.y - mid) - sin(rotation) * (uv.x - mid) + mid
  );
}

float getMaskNoise(
  sampler2D noiseTex,
  vec2 uvScreen,
  float uAspect,
  float noiseScale,
  vec2 noiseOffset,
  float time,
  float stretch
) {
  float dirAngle = -atan(uAspect);

  vec2 uvMask1 = uvScreen;
  uvMask1 -= 1.0;
  uvMask1 *= vec2(uAspect, 1.0) * 0.4 * noiseScale;
  uvMask1 += 1.0;
  uvMask1 += vec2(0.2, -0.3) + noiseOffset;
  uvMask1 = rotateUV(uvMask1, dirAngle);
  uvMask1 -= 1.0;
  float freq = 70.0 * uAspect;
  float amp = 0.025 * 0.2;
  uvMask1.x += sin(uvMask1.y / uAspect * freq + time * 0.45) * amp;
  uvMask1.x += cos(uvMask1.y / uAspect * freq + time * 0.45) * amp;
  uvMask1.y *= stretch;
  uvMask1 += 1.0;
  uvMask1 = rotateUV(uvMask1, -dirAngle);
  float noise1 = texture2D(noiseTex, uvMask1).g;

  vec2 uvMask2 = uvScreen;
  uvMask2 -= 1.0;
  uvMask2 *= vec2(uAspect, 1.0) * 0.4 * noiseScale;
  uvMask2 += 1.0;
  uvMask2 += vec2(-0.2, 0.3) + noiseOffset;
  uvMask2 = rotateUV(uvMask2, dirAngle);
  uvMask2 -= 1.0;
  float coef = uAspect * 0.5;
  freq = 70.0 * 0.025 * coef;
  amp = 10.0 * 0.025 / max(coef, 0.001);
  uvMask2.x += cos(uvMask2.y / uAspect * freq - 0.5 * PI + time * 0.2) * amp;
  uvMask2.y *= stretch;
  uvMask2 += 1.0;
  uvMask2 = rotateUV(uvMask2, -dirAngle);
  float noise2 = texture2D(noiseTex, uvMask2).g;

  return (noise2 + noise1) * 0.5;
}

float getSmokyMask(vec2 uvScreen, float uAspect, float noise, float a, float softness) {
  float cornerDist = length((uvScreen - vec2(1.0)) / vec2(1.0, uAspect));
  cornerDist *= uAspect;
  // Wide envelope so fractal noise carves dramatic smoky fingers rather than a circle
  float maskShape = smoothstep(a + 0.14, a - 0.62, cornerDist);
  float coverShape = smoothstep(a - 0.05, a - 0.72, cornerDist);
  float noiseMaskShape = pow(noise, 0.92) * 1.18 * maskShape + coverShape * 0.46;
  return smoothstep(0.47, 0.47 + softness, noiseMaskShape);
}

void main() {
  vec2 uvScreen = gl_FragCoord.xy / max(uResolution, vec2(1.0));
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  float t = uMaskTransition;
  float gate = smoothstep(0.02, 0.20, t);

  // Pull slightly down along the right edge and narrower horizontally to match immersive-g.com
  vec2 shapedUv = vec2(1.0 - (1.0 - uvScreen.x) * 1.32, 1.0 - (1.0 - uvScreen.y) * 0.88);

  // Domain-warp UV along the diagonal smoke flow so tendrils lick inward from the corner
  float warpA = getMaskNoise(tMaskNoise, shapedUv, aspect, uNoiseScale * 1.5, uNoiseOffset, uTime * 0.55, 0.35);
  float warpB = getMaskNoise(tMaskNoise, shapedUv, aspect, uNoiseScale * 2.8, uNoiseOffset + vec2(0.41, -0.27), uTime * 0.8, 0.25);
  vec2 warpedUv = shapedUv + (vec2(warpA - 0.5, warpB - 0.5) * 0.14) * smoothstep(0.0, 0.45, length(shapedUv - 1.0));

  float baseNoise = getMaskNoise(tMaskNoise, warpedUv, aspect, uNoiseScale * 1.65, uNoiseOffset, uTime * 0.65, 0.46);
  float wispNoise = getMaskNoise(tMaskNoise, warpedUv, aspect, uNoiseScale * 3.4, uNoiseOffset + vec2(-0.23, 0.31), uTime * 0.95, 0.18);
  float fineNoise = getMaskNoise(tMaskNoise, warpedUv, aspect, uNoiseScale * 6.2, uNoiseOffset + vec2(0.17, 0.49), uTime * 0.5, 0.38);

  float combinedNoise = baseNoise * 0.50 + wispNoise * 0.32 + fineNoise * 0.18;

  // Multi-tier organic ink smoke: wispy pale-grey mist → charcoal tendrils → deep velvet black
  float mistMask  = getSmokyMask(shapedUv, aspect, combinedNoise, t + 0.08, 0.22);
  float outerMask = getSmokyMask(shapedUv, aspect, combinedNoise, t + 0.01, 0.13);
  float midMask   = getSmokyMask(shapedUv, aspect, baseNoise * 0.6 + wispNoise * 0.4, t - 0.08, 0.16);
  float coreMask  = getSmokyMask(shapedUv, aspect, baseNoise, t - 0.20, 0.24);

  vec3 inkColor = vec3(0.46);
  inkColor = mix(inkColor, vec3(0.24), outerMask);
  inkColor = mix(inkColor, vec3(0.085), midMask);
  inkColor = mix(inkColor, vec3(0.014), coreMask);

  // Crisp smoky tendrils with soft trailing mist around the outer edge
  float alpha = max(mistMask * 0.34, outerMask * 0.88);
  alpha = mix(alpha, 0.99, coreMask) * gate;

  // Keep the very top-right corner reliably dark beneath the "dhawan" label
  float cornerAnchor = smoothstep(0.32, 0.06, length((shapedUv - vec2(1.0)) * vec2(aspect * 0.8, 1.0)));
  inkColor = mix(inkColor, vec3(0.014), cornerAnchor * 0.85 * gate);
  alpha = max(alpha, cornerAnchor * 0.92 * gate);

  gl_FragColor = vec4(inkColor, alpha);
}
`;
