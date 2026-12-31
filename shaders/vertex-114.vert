#define GLSLIFY 1
#include <common>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
uniform mat4 textureMatrix;varying vec4 vCoord;varying vec2 vUv;varying vec2 vRipplesUv;varying vec3 vToEye;varying vec3 vWorldPosition;varying vec3 vViewDirection;float remap(float value,float start1,float stop1,float start2,float stop2){return start2+(stop2-start2)*((value-start1)/(stop1-start1));}void main(){vUv=uv;vCoord=textureMatrix*vec4(position,1.0);vec4 worldPosition=modelMatrix*vec4(position,1.0);vToEye=cameraPosition-worldPosition.xyz;vWorldPosition=worldPosition.xyz;vRipplesUv.x=remap(worldPosition.x,RIPPLES_MIN_EDGE.x,RIPPLES_MAX_EDGE.x,0.,1.);vRipplesUv.y=remap(worldPosition.z,RIPPLES_MIN_EDGE.y,RIPPLES_MAX_EDGE.y,0.,1.);vec4 mvPosition=viewMatrix*worldPosition;gl_Position=projectionMatrix*mvPosition;
#include <logdepthbuf_vertex>
#include <fog_vertex>
}