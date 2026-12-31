// The scene's custom shader materials, exactly as the site created them:
// GLSL source and uniform values (glTF can't hold shader materials, so
// Scene2.tsx puts these back on the meshes with the same names).
// Uniforms the site changes every frame (time, scroll) start at their captured value.

export type CapturedUniform =
  | number
  | boolean
  | string
  | null
  | { color: number }
  | { array: number[] }
  | { texture: string | null }
  | CapturedUniform[];

export const MATERIALS: Record<
  string,
  {
    vertexShader: string;
    fragmentShader: string;
    uniforms: Record<string, CapturedUniform>;
    transparent: boolean;
    side: number;
    depthWrite: boolean;
    blending: number;
  }
> = {
  mesh_1: {
    vertexShader:
      "#define GLSLIFY 1\nvarying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0);}",
    fragmentShader:
      "#define GLSLIFY 1\nvarying vec2 vUv;uniform float uAlpha;uniform vec2 uResolution;uniform sampler2D uTexture;void main(){vec2 uv=vUv;vec2 screenUv=gl_FragCoord.xy/uResolution;vec3 color=texture2D(uTexture,screenUv).rgb;gl_FragColor=vec4(color,uAlpha);}",
    uniforms: {
      uResolution: {
        array: [0, 0],
      },
      uTexture: null,
      uAlpha: 0,
      viewMatrix: {
        array: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
      },
    },
    transparent: false,
    side: 0,
    depthWrite: true,
    blending: 1,
  },
};
