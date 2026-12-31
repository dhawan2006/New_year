// The scene's custom shader materials, exactly as the site created them:
// GLSL source and uniform values (glTF can't hold shader materials, so
// Scene3.tsx puts these back on the meshes with the same names).
// Uniforms the site changes every frame (time, scroll) start at their captured value.

export type CapturedUniform =
  | number
  | boolean
  | string
  | null
  | { color: number }
  | { array: number[] }
  | { texture: string | null }
  | CapturedUniform[];

export const MATERIALS: Record<
  string,
  {
    vertexShader: string;
    fragmentShader: string;
    uniforms: Record<string, CapturedUniform>;
    transparent: boolean;
    side: number;
    depthWrite: boolean;
    blending: number;
  }
> = {
  mesh_1: {
    vertexShader:
      "#define GLSLIFY 1\n#include <common>\n#include <uv_pars_vertex>\n#include <normal_pars_vertex>\n#include <shadowmap_pars_vertex>\nstruct TransformedConfig{float mouseRadius;float mouseRepulsion;float mouseCurvePower;float depthDistance;float downScale;};float remap(float value,float start1,float stop1,float start2,float stop2){return start2+(stop2-start2)*((value-start1)/(stop1-start1));}float cremap(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}\n#ifndef PI\n#define PI 3.141592653589793\n#endif\nfloat sineInOut(float t){return-0.5*(cos(PI*t)-1.0);}mat3 rotateX_0(in float angle){return mat3(1.0,0.0,0.0,0.0,cos(angle),-sin(angle),0.0,sin(angle),cos(angle));}mat3 rotateY_1(in float angle){return mat3(cos(angle),0.0,sin(angle),0.0,1.0,0.0,-sin(angle),0,cos(angle));}mat3 rotateZ_1(in float angle){return mat3(cos(angle),-sin(angle),0.0,sin(angle),cos(angle),0.0,0.0,0.0,1.0);}mat3 rotateFromEuler_1(vec3 angle){return rotateX_0(angle.x)*rotateY_1(angle.y)*rotateZ_1(angle.z);}mat3 rotateFromAxisAngle(vec3 axis,float angle){axis=normalize(axis);float s=sin(angle);float c=cos(angle);float oc=1.0-c;return mat3(oc*axis.x*axis.x+c,oc*axis.x*axis.y-axis.z*s,oc*axis.z*axis.x+axis.y*s,oc*axis.x*axis.y+axis.z*s,oc*axis.y*axis.y+c,oc*axis.y*axis.z-axis.x*s,oc*axis.z*axis.x-axis.y*s,oc*axis.y*axis.z+axis.x*s,oc*axis.z*axis.z+c);}const float _PI_2182873262=3.1416;vec3 getTransformedPosition(TransformedConfig config,vec3 explosionConfig,vec3 transformed,inout vec3 normal,float linedistance,vec3 centerPosition,vec3 worldMouse,vec3 localMouse,vec3 cameraDirection,vec4 animationProgresses,float explodeCoef,vec2 scrollBounds,float time){float scrollY=animationProgresses.x;float scrollYSlowMo=animationProgresses.y;float hoverProgress=animationProgresses.z;float explodeProgress=animationProgresses.w;vec3 localCenter=vec3(0.,0.,0.);float direction=step(0.,linedistance)*2.-1.;float scrollCoef=1.;float scrollCoefSlowMo=1.;float lineDistCoef=1.;float mouseDistCoef=0.;vec3 _centerPosition=vec3(centerPosition.x,0.,centerPosition.z);vec3 blockNormal=normalize(_centerPosition);float scale=1.00;vec3 offset=vec3(0.);mat3 rotationMatrix=mat3(1.);float stepY=1.;float offstepY=-1.2;float minPosY=.5;float posY=min(minPosY,centerPosition.y);float posCoef=cremap(centerPosition.y,scrollBounds.x,scrollBounds.y,.0,1.);posCoef=cremap(posCoef,.75,.8,1.,0.)*cremap(posCoef,.17,.19,0.,1.);scrollCoef=remap(posY,scrollY+offstepY+stepY,scrollY+offstepY,0.,1.);scrollCoef=sineInOut(max(0.,min(1.,scrollCoef)));scrollCoef*=explodeCoef;scrollCoef*=posCoef;scrollCoefSlowMo=remap(posY,scrollYSlowMo+offstepY+stepY,scrollYSlowMo+offstepY,0.,1.);scrollCoefSlowMo=sineInOut(max(0.,min(1.,scrollCoefSlowMo)));scrollCoefSlowMo*=explodeCoef;scrollCoefSlowMo*=posCoef;float EXPLOSION_ROTATION=explosionConfig.x;float EXPLOSION_OFFSET=explosionConfig.y;float EXPLOSION_RADIUS=explosionConfig.z;float cameraDistance=length(cameraDirection);float cameraDistanceCoef=cremap(cameraDistance,0.,EXPLOSION_RADIUS,1.,0.);float powerCameraDistanceCoef=pow(cameraDistanceCoef,6.);float explosionRotAngle=powerCameraDistanceCoef*EXPLOSION_ROTATION*explodeProgress;vec3 explosionRotAxis=cross(cameraDirection,blockNormal);rotationMatrix*=rotateFromAxisAngle(explosionRotAxis,explosionRotAngle);offset-=normalize(cameraDirection)*EXPLOSION_OFFSET*explodeProgress*cameraDistanceCoef;offset+=normalize(centerPosition)*0.2*cameraDistanceCoef*explodeProgress;float mouseDist=length(localMouse);mouseDistCoef=cremap(mouseDist,0.,max(1.,config.mouseRadius+1.),config.mouseRepulsion,0.);mouseDistCoef=pow(mouseDistCoef,config.mouseCurvePower);mouseDistCoef*=cremap(abs(linedistance),0.,2.,1.,0.);float mouseCoef=max(0.,mouseDistCoef*scrollCoef*scrollCoefSlowMo);offset+=-.3*localMouse*mouseCoef;float lineDistOffset=cremap(abs(linedistance),0.,.8,1.,0.);float lineDistOffsetPower1=pow(lineDistOffset,3.);float lineDistOffsetPower2=pow(lineDistOffset,6.);float theta1=atan(centerPosition.z,centerPosition.x);float theta2=theta1+linedistance;float blockDist=length(centerPosition.xz);vec3 crackPosition=vec3(cos(theta2)*blockDist,centerPosition.y,sin(theta2)*blockDist);vec3 crackToBlock=normalize(crackPosition-centerPosition);float coefScale=lineDistOffsetPower1*scrollCoef;scale*=cremap(coefScale,0.,1.,1.,config.downScale);float HOVER_SCALE=0.2;scale*=cremap(hoverProgress,0.,1.,1.,HOVER_SCALE);float coefOffset=lineDistOffsetPower1*scrollCoef*scrollCoefSlowMo;offset+=config.depthDistance*_centerPosition*coefOffset;offset-=mix(0.3,0.1,lineDistOffsetPower1)*crackToBlock*coefOffset;float HOVER_SPREAD=0.043;offset+=HOVER_SPREAD*_centerPosition*hoverProgress;float coefRotate=lineDistOffsetPower1*scrollCoef*scrollCoefSlowMo;vec3 crackRotAxis=cross(crackToBlock,blockNormal);float crackAngle=max(1.0*_PI_2182873262*mouseCoef,.7*_PI_2182873262*coefRotate);float HOVER_ROTATION=0.15;crackAngle-=HOVER_ROTATION*_PI_2182873262*hoverProgress*pow(lineDistOffset,0.01);rotationMatrix*=rotateFromAxisAngle(crackRotAxis,crackAngle);float autoRotateCoef=lineDistOffsetPower2*scrollCoef*scrollCoefSlowMo;float autoRotateAngle=.05*(time+centerPosition.y)*_PI_2182873262*direction;float autoRotateAmp=.5*autoRotateCoef;rotationMatrix*=rotateFromEuler_1(vec3(autoRotateAmp*cos(autoRotateAngle),autoRotateAmp*sin(autoRotateAngle),0.));transformed-=centerPosition;transformed*=scale;transformed=transformed*rotationMatrix;transformed+=centerPosition;transformed+=offset;normal=normalize(rotationMatrix*normal);return transformed;}mat3 rotateX_1(in float angle){return mat3(1.0,0.0,0.0,0.0,cos(angle),-sin(angle),0.0,sin(angle),cos(angle));}mat3 rotateY_0(in float angle){return mat3(cos(angle),0.0,sin(angle),0.0,1.0,0.0,-sin(angle),0,cos(angle));}mat3 rotateZ_0(in float angle){return mat3(cos(angle),-sin(angle),0.0,sin(angle),cos(angle),0.0,0.0,0.0,1.0);}mat3 rotateX_2(in float angle){return mat3(1.0,0.0,0.0,0.0,cos(angle),-sin(angle),0.0,sin(angle),cos(angle));}mat3 rotateY_2(in float angle){return mat3(cos(angle),0.0,sin(angle),0.0,1.0,0.0,-sin(angle),0,cos(angle));}mat3 rotateZ_2(in float angle){return mat3(cos(angle),-sin(angle),0.0,sin(angle),cos(angle),0.0,0.0,0.0,1.0);}mat3 rotateFromEuler_0(vec3 angle){return rotateX_2(angle.x)*rotateY_2(angle.y)*rotateZ_2(angle.z);}varying vec3 vWorldPosition;varying vec3 vPosition;varying vec3 vViewPosition;varying vec2 vUv2;varying vec2 vUv3;varying vec3 vWorldNormal;varying vec3 vDiffusePosition;varying vec3 vDiffuseNormal;varying vec3 vCenterPosition;attribute vec2 uv3;attribute vec3 _centerposition;attribute float _linedistance;uniform vec3 uMouseIntersection;uniform vec3 uParentPosition;uniform vec3 uCameraProjection;uniform float uTime;uniform vec4 uAnimationProgresses;uniform vec3 uExplosionConfig;uniform float uExplodeCoef;uniform vec2 uScrollBounds;uniform TransformedConfig uTransformedConfig;vec3 fixBlenderOrientation(vec3 vec){return vec3(vec.x,vec.z,-vec.y);}void main(){\n#ifdef USE_UV2\nvUv2=uv2;\n#endif\n#ifdef USE_UV3\nvUv3=uv3;\n#endif\n#include <uv_vertex>\n#include <beginnormal_vertex>\n#include <defaultnormal_vertex>\n#include <begin_vertex>\nmat4 inverseModelMatrix=inverse(modelMatrix);vec3 worldMousePosition=(vec4(uMouseIntersection,1.)*inverseModelMatrix).xyz;vec3 centerPosition=fixBlenderOrientation(_centerposition)-uParentPosition;vec3 localMouse=worldMousePosition-centerPosition-uParentPosition;vec3 cameraDirection=uCameraProjection-centerPosition;vDiffusePosition=transformed;transformed=getTransformedPosition(uTransformedConfig,uExplosionConfig,transformed,transformedNormal,_linedistance,centerPosition,worldMousePosition,localMouse,cameraDirection,uAnimationProgresses,uExplodeCoef,uScrollBounds,uTime);\n#include <normal_vertex>\nvec4 position=vec4(transformed,1.0);\n#ifdef USE_BATCHING\nposition=batchingMatrix*position;\n#endif\n#ifdef USE_INSTANCING\nposition=instanceMatrix*position;\n#endif\nvec4 mPosition=modelMatrix*position;vWorldPosition=mPosition.xyz;vec4 mvPosition=viewMatrix*mPosition;gl_Position=projectionMatrix*mvPosition;\n#include <worldpos_vertex>\n#include <shadowmap_vertex>\nvViewPosition=-mvPosition.xyz;vWorldNormal=normal;vDiffuseNormal=normal;vCenterPosition=centerPosition;}",
    fragmentShader:
      "precision highp float;precision mediump sampler3D;\n#define GLSLIFY 1\n#include <common>\n#include <packing>\n#include <uv_pars_fragment>\n#include <normal_pars_fragment>\n#include <normalmap_pars_fragment>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\nvarying vec3 vWorldPosition;varying vec3 vPosition;varying vec3 vViewPosition;varying vec2 vUv2;varying vec2 vUv3;varying vec3 vWorldNormal;varying vec3 vDiffusePosition;varying vec3 vDiffuseNormal;varying vec3 vCenterPosition;uniform vec4 uAnimationProgresses;uniform vec4 uButtonBounds;uniform float uButtonHover;uniform vec3 uCameraProjection;uniform float uTime;uniform vec2 uResolution;uniform float uMaskTransition;uniform float uFadeToBlack;uniform sampler2D uMatcapTexture;uniform sampler2D uRoughnessTexture;uniform sampler2D uRocksNormalMap;uniform sampler2D uDiffuseMapNight;uniform sampler2D uNoiseTexture;uniform sampler2D tSparkleNoise;uniform sampler2D tFluidFlowmap;uniform sampler2D uNormalMap;uniform sampler2D normalMap2;uniform sampler2D normalMap3;uniform sampler2D normalMap4;uniform sampler2D normalMap5;uniform sampler2D normalMap6;uniform sampler2D tMaskNoise;uniform float uNoiseScale;uniform vec2 uNoiseOffset;\n#ifdef USE_LUT\nuniform sampler3D uLutNight;uniform float uLutSize;uniform sampler3D uLutDay;uniform float uLutDaySize;\n#endif\nvec2 rotateUV_1(vec2 uv,float rotation){float mid=0.5;return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}vec2 rotateUV_1(vec2 uv,float rotation,vec2 mid){return vec2(cos(rotation)*(uv.x-mid.x)+sin(rotation)*(uv.y-mid.y)+mid.x,cos(rotation)*(uv.y-mid.y)-sin(rotation)*(uv.x-mid.x)+mid.y);}vec2 rotateUV_1(vec2 uv,float rotation,float mid){return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}float cremap_1(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}\n#ifndef PI\n#define PI 3.1416\n#endif\nfloat getMaskNoise(sampler2D tMaskNoise,vec2 uvScreen,float uAspect,float uNoiseScale,vec2 uNoiseOffset,float time,float progress,float stretch){float freq;float amp;float noise;float dirAngle=-atan(uAspect);vec2 uvMask1=uvScreen;uvMask1-=1.0;uvMask1*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask1+=1.0;uvMask1+=vec2(0.2,-0.3)+uNoiseOffset;uvMask1=rotateUV_1(uvMask1,dirAngle);uvMask1-=1.0;freq=70.*1.*uAspect;amp=.025*.2;uvMask1.x+=pow(sin(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.x+=pow(cos(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.y*=stretch;uvMask1+=1.0;uvMask1=rotateUV_1(uvMask1,-dirAngle);float noise1=texture2D(tMaskNoise,uvMask1).g;noise=noise1;vec2 uvMask2=uvScreen;uvMask2-=1.0;uvMask2*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask2+=1.0;uvMask2+=vec2(-0.2,0.3)+uNoiseOffset;uvMask2=rotateUV_1(uvMask2,dirAngle);uvMask2-=1.0;float coef=uAspect*.5;freq=70.*.025*coef;amp=10.*.025/coef;uvMask2.x+=pow(cos(uvMask2.y/uAspect*freq-.5*PI),1.)*amp;uvMask2.y*=stretch;uvMask2+=1.0;uvMask2=rotateUV_1(uvMask2,-dirAngle);float noise2=texture2D(tMaskNoise,uvMask2).g;noise=noise2;noise=(noise2+noise1)/2.0;return noise;}float getMask(vec2 uvScreen,float uAspect,float noise,float a,float t,float b){float cornerDist=length((uvScreen-vec2(1.0))/vec2(1.0,uAspect));cornerDist*=uAspect;float maskShape=smoothstep(a,a-.6+b,cornerDist);float coverShape=smoothstep(a-.0,a-.9,cornerDist);float noiseMaskShape=noise*maskShape+pow(coverShape,1.0)*.7;float mask=smoothstep(0.5,0.5+t,noiseMaskShape);return mask;}vec2 getMatcapUv(vec4 mvPosition,vec3 normal){vec3 viewPosition=-mvPosition.xyz;vec3 viewDir=normalize(viewPosition);vec3 x=normalize(vec3(viewDir.z,0.0,-viewDir.x));vec3 y=cross(viewDir,x);return vec2(dot(x,normal),dot(y,normal))*0.495+0.5;}vec3 computeNormal(vec3 transformedNormal,mat3 normalMatrix){return normalize(normalMatrix*transformedNormal);}float remap(float value,float start1,float stop1,float start2,float stop2){return start2+(stop2-start2)*((value-start1)/(stop1-start1));}float cremap_2(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}vec2 rotateUV_0(vec2 uv,float rotation){float mid=0.5;return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}vec2 rotateUV_0(vec2 uv,float rotation,vec2 mid){return vec2(cos(rotation)*(uv.x-mid.x)+sin(rotation)*(uv.y-mid.y)+mid.x,cos(rotation)*(uv.y-mid.y)-sin(rotation)*(uv.x-mid.x)+mid.y);}vec2 rotateUV_0(vec2 uv,float rotation,float mid){return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}\n#ifndef HALF_PI\n#define HALF_PI 1.5707963267948966\n#endif\nfloat sineOut(float t){return sin(t*HALF_PI);}float circularIn(float t){return 1.0-sqrt(max(1.0-t*t,0.));}float getColorIntensity(vec3 color){return color.r*.3+color.g*.59+color.b*.11;}vec4 biplanarMapping(sampler2D sam,in vec3 p,in vec3 n,in float k){vec3 dpdx=dFdx(p);vec3 dpdy=dFdy(p);n=abs(n);ivec3 ma=(n.x>n.y&&n.x>n.z)? ivec3(0,1,2):(n.y>n.z)? ivec3(1,2,0):ivec3(2,0,1);ivec3 mi=(n.x<n.y&&n.x<n.z)? ivec3(0,1,2):(n.y<n.z)? ivec3(1,2,0):ivec3(2,0,1);ivec3 me=ivec3(3)-mi-ma;vec4 x=textureGrad(sam,vec2(p[ma.y],p[ma.z]),vec2(dpdx[ma.y],dpdx[ma.z]),vec2(dpdy[ma.y],dpdy[ma.z]));vec4 y=textureGrad(sam,vec2(p[me.y],p[me.z]),vec2(dpdx[me.y],dpdx[me.z]),vec2(dpdy[me.y],dpdy[me.z]));vec2 w=vec2(n[ma.x],n[me.x]);w=clamp((w-0.5773)/(1.0-0.5773),0.0,1.0);w=pow(w,vec2(k/8.0));return(x*w.x+y*w.y)/(w.x+w.y);}vec3 blendNormal(vec3 normal,float k){vec3 blend;blend.x=pow(normal.x,k);blend.y=pow(normal.y,k);blend.z=pow(normal.z,k);blend/=dot(blend,vec3(1,1,1));return blend;}vec3 triplanarMapping(sampler2D texture_0,vec3 position,vec3 normal_0,float k_0){vec3 normalBlend=blendNormal(normal_0,k_0);vec3 xColor=texture2D(texture_0,position.yz).rgb;vec3 yColor=texture2D(texture_0,position.xz).rgb;vec3 zColor=texture2D(texture_0,position.xy).rgb;return(xColor*normalBlend.x+yColor*normalBlend.y+zColor*normalBlend.z);}mat3 rotateY(in float angle){return mat3(cos(angle),0.0,sin(angle),0.0,1.0,0.0,-sin(angle),0,cos(angle));}struct FluidEffectConfig{float amplitude;float shadowStrength;float fluidMagnitude;float fluidRedCoef;float fluidGreenCoef;float fluidBlueCoef;float linesSpeed;float linesScale;float linesStrength;float linesWaveLength;vec3 baseColor;float baseThreshold;float hueShift;float colorRange;};float cremap_0(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}vec3 hsv2rgb(vec3 c){vec4 K=vec4(1.0,2.0/3.0,1.0/3.0,3.0);vec3 p=abs(fract(c.xxx+K.xyz)*6.0-K.www);return c.z*mix(K.xxx,clamp(p-K.xxx,0.0,1.0),c.y);}vec3 rgb2hsv(vec3 c){vec4 K=vec4(0.0,-1.0/3.0,2.0/3.0,-1.0);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);float e=1.0e-10;return vec3(abs(q.z+(q.w-q.y)/(6.0*d+e)),d/(q.x+e),q.x);}vec3 applyFluidEffect(FluidEffectConfig config,vec3 color,vec4 fluid,vec2 uv,float time,float mask,vec3 normal){float rgbVel=(fluid.r+fluid.g)*0.005*4.;vec3 rgbCoef=vec3(config.fluidRedCoef,config.fluidGreenCoef,config.fluidBlueCoef);vec3 aberrationColor=vec3(sin(rgbVel*rgbCoef));float fluidEdges=smoothstep(0.0,1.0,fluid.b*config.fluidMagnitude);vec2 uvLines=uv+time*0.01*config.linesSpeed;uvLines.x=uvLines.x*1000.0/config.linesScale;uvLines.y=sin(uvLines.y*50.0*config.linesWaveLength)*20.0/config.linesScale;float lines=smoothstep(-1.0,0.5,sin(uvLines.x+uvLines.y));lines=mix(1.0,lines,config.linesStrength);vec3 normalVector=normal;normalVector.z*=config.colorRange;normalVector=normalize(normalVector);vec3 normalColor=(normalVector+1.)/2.;normalColor=rgb2hsv(normalColor);normalColor.r=fract(normalColor.r+config.hueShift);normalColor=hsv2rgb(normalColor);vec3 effectColor=normalColor;color=mix(color,effectColor,mask*fluidEdges*lines*config.amplitude);\n#ifdef SHOW_EFFECT_FLUID\ncolor=vec3(fluidEdges);\n#endif\n#ifdef SHOW_EFFECT_COLORS\ncolor=mix(vec3(1.),effectColor,fluidEdges*config.amplitude);\n#endif\n#ifdef SHOW_EFFECT_LINES\ncolor=vec3(lines);\n#endif\nreturn color;}const FluidEffectConfig effectConfig=FluidEffectConfig(EFFECT_AMPLITUDE,EFFECT_SHADOW_STRENGTH,EFFECT_FLUID_MAGNITUDE,EFFECT_FLUID_RED_COEF,EFFECT_FLUID_GREEN_COEF,EFFECT_FLUID_BLUE_COEF,EFFECT_LINES_SPEED,EFFECT_LINES_SCALE,EFFECT_LINES_STRENGTH,EFFECT_LINES_WAVE_LENGTH,EFFECT_BASE_COLOR,EFFECT_BASE_THRESHOLD,EFFECT_HUE_SHIFT,EFFECT_COLOR_RANGE);float isNorm(vec2 _st){if(_st.x>1.||_st.y>1.||_st.x<0.||_st.y<0.)return 0.;return 1.;}vec3 applyDarkLut(vec3 color){float pixelWidth=1.0/uLutSize;float halfPixelWidth=0.5/uLutSize;vec3 uvw=vec3(halfPixelWidth)+color*(1.0-pixelWidth);return texture(uLutNight,uvw).rgb;}vec3 applyLightLut(vec3 color){float pixelWidth=1.0/uLutDaySize;float halfPixelWidth=0.5/uLutDaySize;vec3 uvw=vec3(halfPixelWidth)+color*(1.0-pixelWidth);return texture(uLutDay,uvw).rgb;}struct MaterialTransform{float inside;vec3 normalColor;vec3 emissiveRadiance;};MaterialTransform getMaterialTransform(vec2 uvCheck,vec2 uv,sampler2D rocksNormalMap){MaterialTransform transform;transform.inside=step(1.,1.-uvCheck.x);vec2 rocksMapUv=mod(uv*ROCK_NORMAL_SIZE,1.);transform.normalColor=mix(vec3(1.),texture2D(rocksNormalMap,rocksMapUv).xyz*2.0-1.0,transform.inside);transform.normalColor.xy*=5.;transform.normalColor.y*=-1.;transform.emissiveRadiance=mix(vec3(1.),vec3(.05),transform.inside);return transform;}vec3 ContrastSaturationBrightness(vec3 color,float brt,float sat,float con){const float AvgLumR=0.5;const float AvgLumG=0.5;const float AvgLumB=0.5;const vec3 LumCoeff=vec3(0.2125,0.7154,0.0721);vec3 AvgLumin=vec3(AvgLumR,AvgLumG,AvgLumB);vec3 brtColor=color*brt;vec3 intensity=vec3(dot(brtColor,LumCoeff));vec3 satColor=mix(intensity,brtColor,sat);vec3 conColor=mix(AvgLumin,satColor,con);return conColor;}void main(){vec4 mvPosition=vec4(-vViewPosition.xyz,1.);float opacity=1.;vec2 uvScreen=gl_FragCoord.xy/uResolution;float aspect=uResolution.x/uResolution.y;float aoStrength=AO_STRENGTH;float roughnessStrength=ROUGHNESS_STRENGTH;float shadowStrength=SHADOW_STRENGTH;float normalMapStrength=NORMAL_MAP_STRENGTH;float indirectLightStrength=INDIRECT_LIGHT_STRENGTH;float matcapStrength=MATCAP_STRENGTH;vec4 backgroundColor=BACKGROUND_COLOR;MaterialTransform materialTransform=getMaterialTransform(INSIDE_CHECK_UV,DIFFUSE_UV,uRocksNormalMap);float inside=step(dot(vWorldNormal.xz,normalize(vWorldPosition.xz)),-0.9);vec3 normal=normalize(vNormal);float faceDirection=gl_FrontFacing ? 1.0 :-1.0;normal*=faceDirection;mat3 tbn=getTangentFrame(-vViewPosition,normal,mix(NORMALMAP_UV,DIFFUSE_UV,materialTransform.inside));vec3 nonPerturbedNormal=normal;vec2 normalMapUv=NORMALMAP_UV;\n#ifdef NORMAL_MAPS_ENABLED\nvec4 normalColor=vec4(0.);normalColor=mix(normalColor,texture2D(normalMap6,vec2(normalMapUv.x-6.,normalMapUv.y)),step(6.,normalMapUv.x)-step(7.,normalMapUv.x));normalColor=mix(normalColor,texture2D(normalMap6,vec2(normalMapUv.x-5.,normalMapUv.y)),step(5.,normalMapUv.x)-step(6.,normalMapUv.x));normalColor=mix(normalColor,texture2D(normalMap5,vec2(normalMapUv.x-4.,normalMapUv.y)),step(4.,normalMapUv.x)-step(5.,normalMapUv.x));normalColor=mix(normalColor,texture2D(normalMap4,vec2(normalMapUv.x-3.,normalMapUv.y)),step(3.,normalMapUv.x)-step(4.,normalMapUv.x));normalColor=mix(normalColor,texture2D(normalMap3,vec2(normalMapUv.x-2.,normalMapUv.y)),step(2.,normalMapUv.x)-step(3.,normalMapUv.x));normalColor=mix(normalColor,texture2D(normalMap2,vec2(normalMapUv.x-1.,normalMapUv.y)),step(1.,normalMapUv.x)-step(2.,normalMapUv.x));normalColor=mix(normalColor,texture2D(normalMap,vec2(normalMapUv.x-0.,normalMapUv.y)),step(0.,normalMapUv.x)-step(1.,normalMapUv.x));vec3 mapN=normalColor.xyz*2.0-1.0;mapN=mix(mapN,materialTransform.normalColor,materialTransform.inside);mapN.xy*=normalScale;mapN.y*=-1.;normal=normalize(tbn*mapN);\n#endif\nfloat yPosDiff=14.7024;float angleDiff=99.9884;mat3 _rotationMatrix=rotateY(angleDiff/360.*PI*2.);vec3 _transformed=vDiffusePosition;_transformed-=vCenterPosition;_transformed.y+=yPosDiff;_transformed+=vCenterPosition;_transformed*=_rotationMatrix;vec3 _normal=normalize(_rotationMatrix*vDiffuseNormal);float lastScene=step(5.,normalMapUv.x)-step(6.,normalMapUv.x);_transformed=mix(vDiffusePosition,_transformed,lastScene);_normal=mix(vDiffuseNormal,_normal,lastScene);vec3 diffuse=biplanarMapping(uDiffuseMapNight,_transformed*.5,_normal,10.).xyz;vec3 diffuseColor=mix(diffuse,backgroundColor.rgb,backgroundColor.a);diffuseColor=ContrastSaturationBrightness(diffuseColor,1.07,0.,3.);vec3 color=diffuseColor;vec2 matcapUv=getMatcapUv(mvPosition,normal);vec3 matcapColor=texture2D(uMatcapTexture,matcapUv).rgb;float matcapIntensity=getColorIntensity(matcapColor);matcapIntensity=cremap_2(matcapIntensity,0.,1.,1.-matcapStrength,1.);matcapColor=vec3(matcapIntensity);vec3 whiteMatcapColor=texture2D(uMatcapTexture,rotateUV_0(matcapUv,PI*0.)).rgb;float whiteMatcapIntensity=getColorIntensity(whiteMatcapColor);whiteMatcapIntensity=1.-cremap_2(whiteMatcapIntensity,0.,1.,1.-matcapStrength,.4);whiteMatcapColor=vec3(whiteMatcapIntensity);vec2 roughnessUv=FRAGMENT_ROUGHNESS_UV;float roughnessIntensity=texture2D(uRoughnessTexture,roughnessUv).r;roughnessIntensity*=(1.-min(1.,roughnessStrength));color*=1.+roughnessIntensity;float shadow=1.;\n#ifdef SHADOWS_ENABLED\nshadow=getShadowMask();\n#endif\nfloat shadeFactor=mix(1.,saturate(shadow),shadowStrength*(1.-inside));shadeFactor-=inside;vec3 realtimeLight=mix(vec3(0.),matcapColor,shadeFactor);realtimeLight*=0.8;realtimeLight=LinearTosRGB(vec4(realtimeLight,1.)).rgb;color*=realtimeLight;vec3 lightColor;lightColor.r=sineOut(color.r);lightColor.g=sineOut(color.g);lightColor.b=sineOut(color.b);\n#ifdef USE_LUT\ncolor=applyDarkLut(saturate(color));\n#endif\nfloat shadowMask=smoothstep(CHROMATIC_SHADOW_RANGE.y,CHROMATIC_SHADOW_RANGE.x,shadeFactor)*CHROMATIC_SHADOW_OPACITY;float fresnelFactor=abs(dot(normal,vec3(0.,0.,1.)));float inversefresnelFactor=1.-pow(1.0-fresnelFactor,CHROMATIC_FRESNEL_SHARPNESS);float mask=max(smoothstep(1.,0.1,mix(inversefresnelFactor,1.,1.-CHROMATIC_FRESNEL_OPACITY)),shadowMask);vec4 fluid=texture2D(tFluidFlowmap,uvScreen);vec3 fluidColor=applyFluidEffect(effectConfig,color,fluid,DIFFUSE_UV,uTime,mask,normal);color=mix(color,fluidColor,1.-materialTransform.inside);color*=1.-uFadeToBlack;\n#ifdef TRANSITION_ENABLED\nfloat t=uMaskTransition;float outOffset=0.;const float MASK_TRANSITION_MAX=3.2;const float MASK_TRANSITION_OVER=0.64;const float MASK_TRANSITION_OUT=0.35;float pct=cremap_2(t,MASK_TRANSITION_OUT,MASK_TRANSITION_MAX,0.,1.);float maskNoise=getMaskNoise(tMaskNoise,uvScreen,aspect,uNoiseScale,uNoiseOffset,uTime,t,.5);float maskNoiseStretch=getMaskNoise(tMaskNoise,uvScreen,aspect,uNoiseScale,uNoiseOffset,uTime,t,.1);outOffset+=0.0;float firstMask=getMask(uvScreen,aspect,maskNoise,t-outOffset,0.15,0.0);outOffset+=0.02;float secondMask=getMask(uvScreen,aspect,maskNoise,t-outOffset,0.15,0.0);outOffset+=0.03;float thirdMask=getMask(uvScreen,aspect,maskNoise,t-outOffset,0.30,0.0);outOffset+=0.05+0.10*cremap_2(pct,.1,.3,1.,.0);float fourthMask=getMask(uvScreen,aspect,maskNoise,t-outOffset,0.30,0.0);outOffset+=0.4;float fivethMask=getMask(uvScreen,aspect,maskNoiseStretch,t-outOffset,0.6,0.2);fivethMask=mix(fivethMask,1.,smoothstep(3.1,3.2,uMaskTransition));vec3 black=color;vec3 borderLayer=vec3(.7);vec3 firstLayer=vec3(.9);vec3 secondLayer=vec3(.4);vec3 thirdLayer=vec3(.2);vec3 fourthLayer=mix(black,vec3(.03),.7);color=borderLayer;color=mix(color,firstLayer,firstMask);color=mix(color,secondLayer,secondMask);color=mix(color,thirdLayer,thirdMask);color=mix(color,fourthLayer,fourthMask);color=mix(color,black,fivethMask);\n#endif\ngl_FragColor=vec4(color,opacity);if(gl_FragColor.a<=0.)discard;}",
    uniforms: {
      uResolution: {
        array: [1440, 900],
      },
      uTime: 13.58969999980926,
      normalMap: null,
      normalMap2: null,
      normalMap3: null,
      normalMap4: null,
      normalMap5: null,
      normalMap6: null,
      uMatcapTexture: {
        texture: "/webgl/about/matcap-6.png",
      },
      uNoiseTexture: {
        texture: "/webgl/global/noises/rgb-attenuation-1,2.png",
      },
      uRocksNormalMap: null,
      uLutNight: null,
      uLutSize: 16,
      uLutDay: null,
      uLutDaySize: 16,
      uDiffuseMapNight: {
        texture: "/webgl/about/marble-texture.webp",
      },
      uRoughnessTexture: {
        texture: "/webgl/about/roughness.jpg",
      },
      tMaskNoise: {
        texture: "/webgl/global/noises/mask-noise.png",
      },
      tBlackDust: {
        texture: "/webgl/about/black-dust.webp",
      },
      tSparkleNoise: {
        texture: "/webgl/global/noises/sparkle-noise.png",
      },
      tFluidFlowmap: null,
      uNoiseScale: 2.5,
      uNoiseOffset: {
        array: [-0.220588235294, -0.572150735294],
      },
      normalScale: {
        array: [1.4, 1.4],
      },
      normalMapTransform: {
        array: [1, 0, 0, 0, 1, 0, 0, 0, 1],
      },
      uMouseIntersection: {
        array: [0, 0, 0],
      },
      uParentPosition: {
        array: [0, 0, 0],
      },
      uMaskTransition: 0,
      uFadeToBlack: 0,
      uCameraProjection: {
        array: [0, 0, 0],
      },
      uButtonBounds: {
        array: [0, 0, 0, 1],
      },
      uButtonHover: 0,
      uAnimationProgresses: {
        array: [0, 0, 0, 0],
      },
      uExplosionConfig: {
        array: [13, 0.18, 2],
      },
      uExplodeCoef: 1,
      uScrollBounds: {
        array: [2.490955352783203, -15.710213979085287],
      },
      uTransformedConfig: null,
      ambientLightColor: [3141.592653589793, 3141.592653589793, 3141.592653589793],
      lightProbe: [
        {
          array: [0, 0, 0],
        },
        {
          array: [0, 0, 0],
        },
        {
          array: [0, 0, 0],
        },
        {
          array: [0, 0, 0],
        },
        {
          array: [0, 0, 0],
        },
        {
          array: [0, 0, 0],
        },
        {
          array: [0, 0, 0],
        },
        {
          array: [0, 0, 0],
        },
        {
          array: [0, 0, 0],
        },
      ],
      directionalLights: [null],
      directionalLightShadows: [null],
      directionalShadowMap: [null],
      directionalShadowMatrix: [
        {
          array: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
        },
      ],
      spotLights: [],
      spotLightShadows: [],
      spotLightMap: [],
      spotShadowMap: [],
      spotLightMatrix: [],
      pointLights: [],
      pointLightShadows: [],
      pointShadowMap: [],
      pointShadowMatrix: [],
      hemisphereLights: [],
      rectAreaLights: [],
      ltc_1: null,
      ltc_2: null,
    },
    transparent: true,
    side: 0,
    depthWrite: true,
    blending: 1,
  },
  mesh_3: {
    vertexShader:
      "#define GLSLIFY 1\nvarying vec3 vNormal;void main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mvPosition;vNormal=normalMatrix*normal;}",
    fragmentShader:
      "#define GLSLIFY 1\nuniform float uFade;uniform vec3 uColor;varying vec3 vNormal;float cremap(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}void main(){float p=uFade*19.;float d=-vNormal.z;float f=pow(d,p);f*=cremap(uFade,0.9999,1.,1.,0.);gl_FragColor=vec4(uColor,f);}",
    uniforms: {
      uFade: 0,
      uColor: {
        color: 15125666,
      },
    },
    transparent: true,
    side: 1,
    depthWrite: true,
    blending: 1,
  },
};
