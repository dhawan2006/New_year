#define GLSLIFY 1
#ifdef USE_NORMAL_MAP
attribute vec4 tangent;
#endif
#<declare_uv_attribute>
varying vec2 vUv;varying vec3 vToEye;varying vec3 vWorldPosition;varying vec3 vNormal;
#ifdef USE_NORMAL_MAP
varying vec3 vTangent;varying vec3 vBitangent;
#endif
#ifdef LINKED_WIND
uniform mat4 uWindMatrix;
#endif
void main(){vec3 transformedNormal=normal;vec4 transformed=vec4(position,1.);
#ifdef LINKED_WIND
transformed=uWindMatrix*transformed;
#endif
vec4 worldPosition=modelMatrix*transformed;vec4 mvPosition=viewMatrix*worldPosition;gl_Position=projectionMatrix*mvPosition;vToEye=cameraPosition-worldPosition.xyz;vWorldPosition=worldPosition.xyz;
#ifdef LINKED_WIND
transformedNormal=(uWindMatrix*vec4(transformedNormal,1.)).xyz;
#endif
vNormal=normalize(transformedNormal);
#ifdef USE_NORMAL_MAP
vec3 objectTangent=vec3(tangent.xyz);vec3 transformedTangent=objectTangent;
#ifdef LINKED_WIND
transformedTangent=(uWindMatrix*vec4(transformedTangent,0.0)).xyz;
#endif
vTangent=normalize(transformedTangent);vBitangent=normalize(cross(vNormal,vTangent)*tangent.w);
#endif
vUv=UV;}