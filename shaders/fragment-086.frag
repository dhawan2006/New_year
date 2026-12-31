precision mediump sampler3D;
#define GLSLIFY 1
uniform sampler2D uMap;uniform sampler2D uNoise;
#ifdef USE_NORMAL_MAP
uniform sampler2D uNormalMap;
#endif
uniform sampler2D uLightMap;
#ifdef USE_ALPHA_MAP
uniform sampler2D uAlphaMap;
#endif
uniform vec2 uIlluminationRange;uniform vec3 uCursorPoint;uniform float uCursorIntensity;uniform float uBakedLightIntensity;uniform vec2 uXBounds;uniform sampler2D tFluidFlowmap;uniform float uTime;uniform float uWaveTime;uniform vec2 uResolution;
#ifdef USE_LUT
uniform sampler3D uLut;uniform float uLutSize;
#endif
varying vec2 vUv;varying vec3 vNormal;
#ifdef USE_NORMAL_MAP
varying vec3 vTangent;varying vec3 vBitangent;
#endif
varying vec3 vToEye;varying vec3 vWorldPosition;
#define saturate(a) clamp( a, 0.0, 1.0 )
float pow2(const in float x){return x*x;}float pow4(const in float x){float x2=x*x;return x2*x2;}struct FadeAnimation{float intensity;float normalMix;vec3 lightDirection;vec2 dotRange;vec2 timeRange;};
#<include_fade_easing>
#<declare_fade_config>
#ifndef PI
#define PI 3.141592653589793
#endif
float sineInOut(float t){return-0.5*(cos(PI*t)-1.0);}
#ifndef HALF_PI
#define HALF_PI 1.5707963267948966
#endif
float sineOut(float t){return sin(t*HALF_PI);}float cremap_0(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}float remap(float value,float start1,float stop1,float start2,float stop2){return start2+(stop2-start2)*((value-start1)/(stop1-start1));}vec2 getMatcapUv(vec4 mvPosition,vec3 normal){vec3 viewPosition=-mvPosition.xyz;vec3 viewDir=normalize(viewPosition);vec3 x=normalize(vec3(viewDir.z,0.0,-viewDir.x));vec3 y=cross(viewDir,x);return vec2(dot(x,normal),dot(y,normal))*0.495+0.5;}struct FluidEffectConfig{float amplitude;float shadowStrength;float fluidMagnitude;float fluidRedCoef;float fluidGreenCoef;float fluidBlueCoef;float linesSpeed;float linesScale;float linesStrength;float linesWaveLength;vec3 baseColor;float baseThreshold;float hueShift;float colorRange;};float cremap_1(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}vec3 hsv2rgb(vec3 c){vec4 K=vec4(1.0,2.0/3.0,1.0/3.0,3.0);vec3 p=abs(fract(c.xxx+K.xyz)*6.0-K.www);return c.z*mix(K.xxx,clamp(p-K.xxx,0.0,1.0),c.y);}vec3 rgb2hsv(vec3 c){vec4 K=vec4(0.0,-1.0/3.0,2.0/3.0,-1.0);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);float e=1.0e-10;return vec3(abs(q.z+(q.w-q.y)/(6.0*d+e)),d/(q.x+e),q.x);}vec3 applyFluidEffect(FluidEffectConfig config,vec3 color,vec4 fluid,vec2 uv,float time,float mask,vec3 normal){float rgbVel=(fluid.r+fluid.g)*0.005*4.;vec3 rgbCoef=vec3(config.fluidRedCoef,config.fluidGreenCoef,config.fluidBlueCoef);vec3 aberrationColor=vec3(sin(rgbVel*rgbCoef));float fluidEdges=smoothstep(0.0,1.0,fluid.b*config.fluidMagnitude);vec2 uvLines=uv+time*0.01*config.linesSpeed;uvLines.x=uvLines.x*1000.0/config.linesScale;uvLines.y=sin(uvLines.y*50.0*config.linesWaveLength)*20.0/config.linesScale;float lines=smoothstep(-1.0,0.5,sin(uvLines.x+uvLines.y));lines=mix(1.0,lines,config.linesStrength);vec3 normalVector=normal;normalVector.z*=config.colorRange;normalVector=normalize(normalVector);vec3 normalColor=(normalVector+1.)/2.;normalColor=rgb2hsv(normalColor);normalColor.r=fract(normalColor.r+config.hueShift);normalColor=hsv2rgb(normalColor);vec3 effectColor=normalColor;color=mix(color,effectColor,mask*fluidEdges*lines*config.amplitude);
#ifdef SHOW_EFFECT_FLUID
color=vec3(fluidEdges);
#endif
#ifdef SHOW_EFFECT_COLORS
color=mix(vec3(1.),effectColor,fluidEdges*config.amplitude);
#endif
#ifdef SHOW_EFFECT_LINES
color=vec3(lines);
#endif
return color;}const FluidEffectConfig effectConfig=FluidEffectConfig(EFFECT_AMPLITUDE,EFFECT_SHADOW_STRENGTH,EFFECT_FLUID_MAGNITUDE,EFFECT_FLUID_RED_COEF,EFFECT_FLUID_GREEN_COEF,EFFECT_FLUID_BLUE_COEF,EFFECT_LINES_SPEED,EFFECT_LINES_SCALE,EFFECT_LINES_STRENGTH,EFFECT_LINES_WAVE_LENGTH,EFFECT_BASE_COLOR,EFFECT_BASE_THRESHOLD,EFFECT_HUE_SHIFT,EFFECT_COLOR_RANGE);vec3 packNormalToRGB(const in vec3 normal){return normalize(normal)*0.5+0.5;}float getDistanceAttenuation(const in float lightDistance,const in float cutoffDistance,const in float decayExponent){float distanceFalloff=1.0/max(pow(lightDistance,decayExponent),0.01);if(cutoffDistance>0.0){distanceFalloff*=pow2(saturate(1.0-pow4(lightDistance/cutoffDistance)));}return distanceFalloff;}void cursorLight(const vec3 surfaceNormal,const vec3 eyeDirection,const vec3 cursorPos,const vec3 worldPos,inout vec3 outputColor){vec3 diffuseColor=vec3(0.);vec3 specularColor=vec3(0.);vec3 cursorDir=normalize(cursorPos-worldPos);float attenuation=getDistanceAttenuation(length(cursorPos-worldPos),-1.,CURSOR_DECAY);vec3 reflection=normalize(reflect(-cursorDir,surfaceNormal));float direction=max(0.0,dot(normalize(eyeDirection),reflection));specularColor+=pow(direction,SHININESS)*CURSOR_COLOR*SPECULAR*0.001;diffuseColor+=max(dot(cursorDir,surfaceNormal),0.0)*CURSOR_COLOR*DIFFUSE*0.001;outputColor+=diffuseColor*uCursorIntensity*attenuation;outputColor+=specularColor*uCursorIntensity*attenuation;}float fadeFromNormal(vec3 worldPos,vec3 normal,float progress,FadeAnimation animation){vec3 n=normalize(mix(normalize(vWorldPosition-SCENE_CENTER),normal,animation.normalMix));float lightDot=dot(n,normalize(animation.lightDirection));lightDot=cremap_0(lightDot,animation.dotRange.x,animation.dotRange.y,-1.,1.);return cremap_0(lightDot,-2.+(progress*3.),-1.+(progress*3.),1.,0.)*animation.intensity;}float impulse(float k,float x){float h=k*x;return h*exp(1.0-h);}void main(){vec2 uv=vUv;vec2 screenUv=gl_FragCoord.xy/uResolution;vec3 normal=normalize(vNormal);
#ifdef USE_NORMAL_MAP
float normalScale=1.;mat3 tbn=mat3(normalize(vTangent),normalize(vBitangent),normal);vec3 mapN=texture2D(uNormalMap,vUv).xyz*2.0-1.0;mapN.xy*=normalScale;normal=normalize(tbn*mapN);
#endif
float p1=FADE_EASE_1(cremap_0(uBakedLightIntensity,FADE_1.timeRange.x,FADE_1.timeRange.y,0.,1.));float n1=fadeFromNormal(vWorldPosition,normal,p1,FADE_1);float p2=FADE_EASE_2(cremap_0(uBakedLightIntensity,FADE_2.timeRange.x,FADE_2.timeRange.y,0.,1.));float n2=fadeFromNormal(vWorldPosition,normal,p2,FADE_2);float p3=FADE_EASE_3(cremap_0(uBakedLightIntensity,FADE_3.timeRange.x,FADE_3.timeRange.y,0.,1.));float n3=fadeFromNormal(vWorldPosition,normal,p3,FADE_3);float normalBakeFade=max(max(n1,n2),n3);float bakedLightIntensity=normalBakeFade;vec2 illuminationRemap=vec2(uIlluminationRange.x,uIlluminationRange.y);
#ifdef LIGHTMAP_CHANNEL
vec3 illuminationTexel=texture2D(uLightMap,vUv).rgb;float bakedIllumination=illuminationTexel[LIGHTMAP_CHANNEL];
#else
float bakedIllumination=texture2D(uLightMap,vUv).r;
#endif
bakedIllumination=cremap_0(bakedIllumination,illuminationRemap.x,illuminationRemap.y,0.,1.);vec4 bakedTexture=texture2D(uMap,vUv);vec3 color=vec3(0.);cursorLight(normal,vToEye,uCursorPoint,vWorldPosition,color);color*=bakedIllumination;
#ifdef COLOR
color=COLOR*bakedLightIntensity;
#endif
color+=bakedTexture.rgb*bakedLightIntensity;
#ifdef USE_LUT
float pixelWidth=1.0/uLutSize;float halfPixelWidth=0.5/uLutSize;vec3 uvw=vec3(halfPixelWidth)+color*(1.0-pixelWidth);color=texture(uLut,uvw).rgb;
#endif
vec2 dir=(screenUv-vec2(0.5,0.3));float mag=length(dir);float angle=atan(dir.x,dir.y);float compensatedMag=uTime*-0.06+mag*10.;angle+=(cos(compensatedMag*0.3+4.43298)-sin(compensatedMag*0.03+0.535))*2.;vec4 noise=texture2D(uNoise,vec2(angle*0.6,compensatedMag+vWorldPosition.x*2.)*0.2);float velocityStrength=smoothstep(0.9,0.2,max(max(noise.r,noise.b),noise.g));velocityStrength=pow(velocityStrength,0.3);vec2 fakeVelocity=normalize(noise.rg)*6.;fakeVelocity*=velocityStrength+0.1;float time=uTime;float waveTime=uWaveTime;float correctedTime=(time-waveTime)*0.35;vec3 worldPosition=vWorldPosition;float timeOffset=length(SCENE_CENTER-worldPosition-vec3(0.,0.2,0.));timeOffset=remap(worldPosition.x,uXBounds.x,uXBounds.y,1.,0.);float wave=impulse(6.,clamp(correctedTime-timeOffset,0.,1.));vec4 fluid=vec4(fakeVelocity,length(fakeVelocity),0.);fluid*=wave;fluid*=normalBakeFade;float fresnelFactor=abs(dot(vToEye,vNormal));float inversefresnelFactor=1.0-fresnelFactor;inversefresnelFactor=pow(inversefresnelFactor,1.);fluid*=inversefresnelFactor*2.;color=applyFluidEffect(effectConfig,color,fluid,uv,uTime,1.,normal.zyx);gl_FragColor=vec4(color,1.);
#ifdef USE_ALPHA_MAP
#ifdef ALPHAMAP_CHANNEL
vec3 alphaTexel=texture2D(uAlphaMap,vUv).rgb;float alpha=alphaTexel[ALPHAMAP_CHANNEL];
#else
float alpha=texture2D(uAlphaMap,vUv).b;
#endif
gl_FragColor.a=alpha;
#endif
#if DEBUG == 1
gl_FragColor.rgb=packNormalToRGB(normal);
#elif DEBUG == 2
gl_FragColor.rgb=vec3(bakedIllumination);
#endif
#ifdef DEBUG_COLOR
gl_FragColor.rgb+=pow(1.-dot(normal,normalize(vToEye)),1.)*DEBUG_COLOR;
#endif
if(gl_FragColor.a<0.05)discard;}