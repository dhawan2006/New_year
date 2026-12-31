#define GLSLIFY 1
varying vec2 vUv;void main(){vUv=uv;vec3 pos=position.xyz;gl_Position=vec4(pos,1.0);}