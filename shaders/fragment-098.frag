#define GLSLIFY 1
varying vec2 vUv;varying float vZ;varying float vLife;varying vec3 vPosition;uniform sampler2D uTexture;uniform sampler2D uDepthTexture;uniform vec2 uResolution;uniform float uCameraNear;uniform float uCameraFar;
#include <packing>
float readDepth(sampler2D depthSampler,vec2 coord){float fragCoordZ=texture2D(depthSampler,coord).x;return perspectiveDepthToViewZ(fragCoordZ,uCameraNear,uCameraFar);}void main(){vec2 depthUv=gl_FragCoord.xy/uResolution.xy;float sceneDepth=readDepth(uDepthTexture,depthUv);float currentDepth=vZ;float depthDiff=clamp((currentDepth-sceneDepth)/TRANSITION_SIZE,0.0,1.0);float depthAlpha=depthDiff*depthDiff;float lifeRange=0.1;float lifeAlpha=smoothstep(0.0,lifeRange,vLife)*smoothstep(1.0,1.0-lifeRange,vLife);vec4 color=texture2D(uTexture,vUv);color.rgb*=COLOR;gl_FragColor=color;float areaAlpha=clamp(SPOTLIGHT_SIZE-length(vPosition-SPOTLIGHT_CENTER),0.,1.);gl_FragColor.a*=OPACITY*depthAlpha*lifeAlpha*areaAlpha;
#ifdef DEBUG_SPOTLIGHT
float isInArea=step(0.01,areaAlpha);gl_FragColor=vec4(isInArea,1.-isInArea,0.,OPACITY*depthAlpha*lifeAlpha*color.a);
#endif
if(gl_FragColor.a<0.0001)discard;}