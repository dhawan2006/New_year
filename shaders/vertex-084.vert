#define GLSLIFY 1
varying vec3 vNormal;void main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mvPosition;vNormal=normalMatrix*normal;}