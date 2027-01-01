export default /* glsl */ `
precision highp float;

varying vec2 vUv;
uniform sampler2D uTexture;
uniform sampler2D tMaskNoise;
uniform sampler2D tFlow;
uniform float uTime;
uniform float uHover;
uniform vec2 uMouse; // UV space inside the video frame [0..1]
uniform vec2 uResolution;
uniform vec2 uRandom;

vec3 rgb2hsv(vec3 c) {
  vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
  vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
  vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
  float d = q.x - min(q.w, q.y);
  float e = 1.0e-10;
  return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
}

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

void main() {
  vec2 flow = texture2D(tFlow, vUv).rg;
  float flowMag = clamp(length(flow), 0.0, 1.0);

  // Ported from assets-entry-DyxL_KXi-33.frag.glsl (Immersive Garden video hover shader)
  vec2 uvHoverNoise = vUv * 0.38 + uRandom + vec2(-0.012, -0.022) * uTime;
  float hoverNoise = texture2D(tMaskNoise, uvHoverNoise).g;
  float hoverNoise2 = texture2D(tMaskNoise, vUv * 0.85 - uRandom + vec2(0.018, 0.01) * uTime).g;
  float combinedNoise = hoverNoise * 0.65 + hoverNoise2 * 0.35;

  vec2 mouseDiff = uMouse - vUv;
  float dist = length(mouseDiff);
  float mouseFalloff = smoothstep(uHover * 0.72 + sin(uTime * 1.1) * 0.05, 0.0, dist);
  float noiseMask = smoothstep(0.24, 0.48, mouseFalloff * uHover * combinedNoise);

  // Subtle breathing zoom + crisp edge scale on hover
  vec2 uvImage = vUv - 0.5;
  float zoom = mix(1.0, 0.945, uHover) * mix(1.0, 1.0 + sin(uTime * 0.45) * 0.018, uHover);
  uvImage *= zoom;

  // Fluid ripple UV displacement trailing behind the cursor
  uvImage += flow * (0.016 * uHover + 0.004);
  uvImage += (vec2(hoverNoise, hoverNoise2) - 0.5) * 0.012 * noiseMask;
  uvImage += 0.5;
  uvImage = clamp(uvImage, vec2(0.001), vec2(0.999));

  // Subtle chromatic edge shimmer along active ripple waves
  vec2 caOffset = flow * 0.0022 * uHover;
  float r = texture2D(uTexture, clamp(uvImage + caOffset, 0.001, 0.999)).r;
  float g = texture2D(uTexture, uvImage).g;
  float b = texture2D(uTexture, clamp(uvImage - caOffset, 0.001, 0.999)).b;
  vec3 color = vec3(r, g, b);

  // Original HSV luminous ripple + smoky 20% cinematic hover dimming
  vec3 colorHSV = rgb2hsv(color);
  colorHSV.b += noiseMask * 0.085 + flowMag * 0.05 * uHover;
  colorHSV.g *= mix(1.0, 0.86, noiseMask);
  color = hsv2rgb(colorHSV);

  // Organic smoky shadow wave sweeping around the cursor inside the frame
  float smokeWave = smoothstep(0.15, 0.72, (1.0 - mouseFalloff) * combinedNoise * uHover);
  color = mix(color, color * 0.58, smokeWave * 0.55);
  color = mix(color, color * 0.82, uHover);

  gl_FragColor = vec4(color, 1.0);
}
`;
