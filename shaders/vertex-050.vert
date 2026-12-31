#define GLSLIFY 1
attribute vec2 layoutUv;varying vec2 vUv;varying vec2 vLayoutUv;void main(){vec3 pos=position;vUv=uv;vLayoutUv=layoutUv;gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.0);}