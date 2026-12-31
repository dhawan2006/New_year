#define GLSLIFY 1
attribute vec3 aSeed;attribute float aOffset;varying vec2 vUv;varying float vProgress;varying float vAlpha;uniform float uTime;uniform float uDpr;uniform float uOpacity;float remap(float value,float start1,float stop1,float start2,float stop2){return start2+(stop2-start2)*((value-start1)/(stop1-start1));}float cremap(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}
#define PI 3.1416
void main(){vUv=uv;float time=uTime*SPEED;vProgress=fract(time+aOffset);vec3 transformed=position;transformed.xz+=OFFSET;transformed.y=remap(vProgress,1.,0.,CEILING_HEIGHT,GROUND_HEIGHT);transformed.z+=sin(uTime*0.2+aSeed.x*PI*2.)*0.05;transformed.z+=sin(vProgress*PI+uTime*0.01)*0.1;transformed.z+=vProgress*0.3;transformed.x+=vProgress*0.3;float spotLightThreshold=remap(transformed.y,CEILING_HEIGHT,GROUND_HEIGHT,SPOTLIGHT_TOP,SPOTLIGHT_BOTTOM);float spotLight=cremap(length(transformed.xz),spotLightThreshold,spotLightThreshold+SPOTLIGHT_FADE,1.,0.);vAlpha=cremap(transformed.y,CEILING_HEIGHT,CEILING_HEIGHT-0.1,0.,1.);vAlpha*=cremap(transformed.y,GROUND_HEIGHT,GROUND_HEIGHT+0.1,0.,1.);vAlpha*=remap(aSeed.y,0.,1.,RANDOM_ALPHA.x,RANDOM_ALPHA.y);vAlpha*=uOpacity;
#ifdef DEBUG_VISIBILITY
vAlpha=spotLight;
#else
vAlpha*=spotLight;
#endif
vec4 mvPosition=modelViewMatrix*vec4(transformed,1.0);gl_Position=projectionMatrix*mvPosition;float size=remap(aSeed.z,0.,1.,RANDOM_SIZE.x,RANDOM_SIZE.y);float scale=uDpr*0.5;gl_PointSize=size;gl_PointSize*=(scale/-mvPosition.z);}