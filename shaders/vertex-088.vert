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
uniform mat4 bindMatrix;uniform mat4 bindMatrixInverse;uniform highp sampler2D boneTexture;mat4 getBoneMatrix(const in float i){int size=textureSize(boneTexture,0).x;int j=int(i)*4;int x=j % size;int y=j/size;vec4 v1=texelFetch(boneTexture,ivec2(x,y),0);vec4 v2=texelFetch(boneTexture,ivec2(x+1,y),0);vec4 v3=texelFetch(boneTexture,ivec2(x+2,y),0);vec4 v4=texelFetch(boneTexture,ivec2(x+3,y),0);return mat4(v1,v2,v3,v4);}void main(){vec3 transformedNormal=normal;
#ifdef USE_NORMAL_MAP
vec3 transformedTangent=vec3(tangent.xyz);
#endif
vec4 transformed=vec4(position,1.);mat4 boneMatX=getBoneMatrix(skinIndex.x);mat4 boneMatY=getBoneMatrix(skinIndex.y);mat4 boneMatZ=getBoneMatrix(skinIndex.z);mat4 boneMatW=getBoneMatrix(skinIndex.w);mat4 skinMatrix=mat4(0.0);skinMatrix+=skinWeight.x*boneMatX;skinMatrix+=skinWeight.y*boneMatY;skinMatrix+=skinWeight.z*boneMatZ;skinMatrix+=skinWeight.w*boneMatW;skinMatrix=bindMatrixInverse*skinMatrix*bindMatrix;transformedNormal=vec4(skinMatrix*vec4(transformedNormal,0.0)).xyz;
#ifdef LINKED_WIND
transformedNormal=(uWindMatrix*vec4(transformedNormal,1.)).xyz;
#endif
#ifdef USE_NORMAL_MAP
transformedTangent=vec4(skinMatrix*vec4(transformedTangent,0.0)).xyz;
#ifdef LINKED_WIND
transformedTangent=(uWindMatrix*vec4(transformedTangent,0.0)).xyz;
#endif
#endif
vec4 skinVertex=bindMatrix*transformed;vec4 skinned=vec4(0.0);skinned+=boneMatX*skinVertex*skinWeight.x;skinned+=boneMatY*skinVertex*skinWeight.y;skinned+=boneMatZ*skinVertex*skinWeight.z;skinned+=boneMatW*skinVertex*skinWeight.w;transformed.xyz=(bindMatrixInverse*skinned).xyz;
#ifdef LINKED_WIND
transformed.xyz-=OBJECT_ORIGIN;transformed=uWindMatrix*transformed;transformed.xyz+=OBJECT_ORIGIN;
#endif
vec4 worldPosition=modelMatrix*transformed;vec4 mvPosition=viewMatrix*worldPosition;gl_Position=projectionMatrix*mvPosition;vToEye=cameraPosition-worldPosition.xyz;vWorldPosition=worldPosition.xyz;vNormal=normalize(transformedNormal);
#ifdef USE_NORMAL_MAP
vTangent=normalize(transformedTangent);vBitangent=normalize(cross(vNormal,vTangent)*tangent.w);
#endif
vUv=UV;}