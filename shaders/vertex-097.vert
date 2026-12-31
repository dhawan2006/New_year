#define GLSLIFY 1
#ifdef USE_NORMAL_MAP
attribute vec4 tangent;
#endif
#<declare_uv_attribute>
#ifdef USE_ATTRIBUTES
attribute vec3 _base;attribute vec3 _center;attribute float _index;
#else
const float _index=0.;
#endif
#ifdef USE_ATTRIBUTES
uniform float uTime;uniform float uWindSpeed;uniform float uWindStrength;uniform vec3 uWindDirection;uniform float uWindAmplitudeSharpness;
#else
uniform mat4 uWindMatrix;
#endif
uniform mat4 uMouseWindMatrix;struct BranchMovement{vec2 swayA;vec2 swayB;vec2 movementRandomization;vec2 suppressPower;vec2 branchNoise;};uniform BranchMovement uBranchMovement;varying vec2 vUv;varying vec3 vToEye;varying vec3 vWorldPosition;varying vec3 vNormal;
#ifdef USE_NORMAL_MAP
varying vec3 vTangent;varying vec3 vBitangent;
#endif
float hash13(vec3 p3){p3=fract(p3*0.1031);p3+=dot(p3,p3.zyx+31.32);return fract((p3.x+p3.y)*p3.z);}
#define PI 3.1415
#ifdef USE_ATTRIBUTES
float pseudoNoise(float x){return(sin(x)+sin(2.2*x+5.52)+sin(2.9*x+0.93)+sin(4.6*x+8.94))/4.;}mat4 rotate4d(in vec3 a,in float r){a=normalize(a);float s=sin(r);float c=cos(r);float oc=1.0-c;return mat4(oc*a.x*a.x+c,oc*a.x*a.y-a.z*s,oc*a.z*a.x+a.y*s,0.0,oc*a.x*a.y+a.z*s,oc*a.y*a.y+c,oc*a.y*a.z-a.x*s,0.0,oc*a.z*a.x-a.y*s,oc*a.y*a.z+a.x*s,oc*a.z*a.z+c,0.0,0.0,0.0,0.0,1.0);}mat4 rotate4dY(in float r){return mat4(vec4(cos(r),0.,-sin(r),0),vec4(0.,1.,0.,0.),vec4(sin(r),0.,cos(r),0.),vec4(0.,0.,0.,1.));}vec3 fixBlenderOrientation(vec3 vec){return vec3(vec.x,vec.z,-vec.y);}float sampleWindStrength(float x,float S){float D=(1./(1.1*S+0.24))+0.25;float base=cos(x*PI)*cos(x*3.*PI)*cos(x*5.*PI)*cos(x*7.*PI)+sin(x*25.*PI)*0.1;float baseSign=sign(base);float p=1./(-abs(base)-(1./D))+D;return p*baseSign*S;}
#endif
void main(){vec3 transformedNormal=normal;vec4 transformed=vec4(position,1.);mat4 outMatrix;
#ifdef USE_ATTRIBUTES
vec3 base=fixBlenderOrientation(_base);vec3 center=fixBlenderOrientation(_center);vec3 upVector=normalize(center-base);float time=(uTime*uWindSpeed)+10.;float timeWithDelay=time-0.1;float branchSwayPowerA=mix(uBranchMovement.swayA.x,uBranchMovement.swayA.y,hash13(base+0.));float branchSwayPowerB=mix(uBranchMovement.swayB.x,uBranchMovement.swayB.y,hash13(base+1.));float branchMovementRandomization=mix(uBranchMovement.movementRandomization.x,uBranchMovement.movementRandomization.y,hash13(base+2.));float branchSuppressPower=mix(uBranchMovement.suppressPower.x,uBranchMovement.suppressPower.y,hash13(base+3.));float branchNoise=mix(uBranchMovement.branchNoise.x,uBranchMovement.branchNoise.y,pseudoNoise(hash13(base+4.)*1000.+time*0.8));vec3 windDir=uWindDirection;float windPower=sampleWindStrength(time,uWindAmplitudeSharpness)*uWindStrength;float delayedWindPower=sampleWindStrength(timeWithDelay,uWindAmplitudeSharpness)*uWindStrength;float facingWind=dot(upVector,windDir);float a=branchSwayPowerA*cos(time+branchNoise*branchMovementRandomization);float b=branchSwayPowerB*cos(timeWithDelay+branchNoise*branchMovementRandomization);float oldA=a;a=-0.5*a+branchSuppressPower*branchSwayPowerA;b*=windPower;a=mix(oldA*windPower,a*windPower,delayedWindPower*clamp(1.-facingWind,0.0,1.0));vec3 windTangent=vec3(-windDir.z,windDir.y,windDir.x);mat4 rotation1=rotate4d(windTangent,a);mat4 rotation2=rotate4dY(b);outMatrix[0]=mix(rotation1[0],rotation2[0],1.-abs(facingWind));outMatrix[1]=mix(rotation1[1],rotation2[1],1.-abs(facingWind));outMatrix[2]=mix(rotation1[2],rotation2[2],1.-abs(facingWind));outMatrix[3][3]=1.;transformed.xyz-=base;transformed=uMouseWindMatrix*outMatrix*transformed;transformed.xyz+=base;
#else
outMatrix=uWindMatrix;transformed=uMouseWindMatrix*uWindMatrix*transformed;
#endif
vec4 worldPosition=modelMatrix*transformed;vec4 mvPosition=viewMatrix*worldPosition;gl_Position=projectionMatrix*mvPosition;vToEye=cameraPosition-worldPosition.xyz;vWorldPosition=worldPosition.xyz;transformedNormal=(outMatrix*vec4(transformedNormal,1.)).xyz;vNormal=normalize(transformedNormal);
#ifdef USE_NORMAL_MAP
vec3 objectTangent=vec3(tangent.xyz);vec3 transformedTangent=(outMatrix*vec4(objectTangent,0.0)).xyz;vTangent=normalize(transformedTangent);vBitangent=normalize(cross(vNormal,vTangent)*tangent.w);
#endif
vUv=UV;}