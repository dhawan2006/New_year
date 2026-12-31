#define GLSLIFY 1
varying vec2 vUv;uniform mat4 uMouseWindMatrix;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*uMouseWindMatrix*vec4(position,1.0);}