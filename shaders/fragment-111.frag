#define GLSLIFY 1
varying vec2 vUv;uniform sampler2D uTexture;void main(){vec2 uv=vUv;vec4 texel=texture2D(uTexture,vUv);gl_FragColor=vec4(texel.rgb*100.,1.);}