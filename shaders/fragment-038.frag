precision highp float;
#define GLSLIFY 1
vec2 rotateUV(vec2 uv,float rotation){float mid=0.5;return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}vec2 rotateUV(vec2 uv,float rotation,vec2 mid){return vec2(cos(rotation)*(uv.x-mid.x)+sin(rotation)*(uv.y-mid.y)+mid.x,cos(rotation)*(uv.y-mid.y)-sin(rotation)*(uv.x-mid.x)+mid.y);}vec2 rotateUV(vec2 uv,float rotation,float mid){return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}float cremap(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}
#ifndef PI
#define PI 3.1416
#endif
float getMaskNoise(sampler2D tMaskNoise,vec2 uvScreen,float uAspect,float uNoiseScale,vec2 uNoiseOffset,float time,float progress,float stretch){float freq;float amp;float noise;float dirAngle=-atan(uAspect);vec2 uvMask1=uvScreen;uvMask1-=1.0;uvMask1*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask1+=1.0;uvMask1+=vec2(0.2,-0.3)+uNoiseOffset;uvMask1=rotateUV(uvMask1,dirAngle);uvMask1-=1.0;freq=70.*1.*uAspect;amp=.025*.2;uvMask1.x+=pow(sin(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.x+=pow(cos(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.y*=stretch;uvMask1+=1.0;uvMask1=rotateUV(uvMask1,-dirAngle);float noise1=texture2D(tMaskNoise,uvMask1).g;noise=noise1;vec2 uvMask2=uvScreen;uvMask2-=1.0;uvMask2*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask2+=1.0;uvMask2+=vec2(-0.2,0.3)+uNoiseOffset;uvMask2=rotateUV(uvMask2,dirAngle);uvMask2-=1.0;float coef=uAspect*.5;freq=70.*.025*coef;amp=10.*.025/coef;uvMask2.x+=pow(cos(uvMask2.y/uAspect*freq-.5*PI),1.)*amp;uvMask2.y*=stretch;uvMask2+=1.0;uvMask2=rotateUV(uvMask2,-dirAngle);float noise2=texture2D(tMaskNoise,uvMask2).g;noise=noise2;noise=(noise2+noise1)/2.0;return noise;}float getMask(vec2 uvScreen,float uAspect,float noise,float a,float t,float b){float cornerDist=length((uvScreen-vec2(1.0))/vec2(1.0,uAspect));cornerDist*=uAspect;float maskShape=smoothstep(a,a-.6+b,cornerDist);float coverShape=smoothstep(a-.0,a-.9,cornerDist);float noiseMaskShape=noise*maskShape+pow(coverShape,1.0)*.7;float mask=smoothstep(0.5,0.5+t,noiseMaskShape);return mask;}varying vec2 vUv;uniform float uTime;uniform vec2 uResolution;uniform vec3 uBaseColor;uniform sampler2D tPrevViewBg;uniform sampler2D tPrevViewUi;uniform float uPrevViewAlpha;uniform sampler2D tView1Bg;uniform sampler2D tView1Ui;uniform float uView1Alpha;uniform sampler2D tView2Bg;uniform sampler2D tView2Ui;uniform float uView2Alpha;uniform float uAboutViewMaskTransition;uniform sampler2D tAboutViewMaskNoise;uniform float uAboutViewNoiseScale;uniform vec2 uAboutViewNoiseOffset;uniform sampler2D tFluidFlowmap;void main(){vec2 uvScreen=gl_FragCoord.xy/uResolution;float aspect=uResolution.x/uResolution.y;vec4 color=vec4(uBaseColor,1.);vec4 nextColor;float opacity;vec2 uv=vUv;vec2 uvBG=uv;vec2 uvUI=uv;
#ifdef PREV_VIEW
opacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewBg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewUi,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);
#endif
#ifdef MAIN_VIEW
opacity=uView1Alpha;nextColor=texture2D(tView1Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);
#if defined(UI_DISTORTION)
vec3 fluid=texture2D(tFluidFlowmap,uvScreen).rgb;nextColor=vec4(0);const int COUNT=20;for(int i=0;i<COUNT;i++){uvUI-=fluid.rg*0.000007*.4;nextColor+=texture2D(tView1Ui,uvUI);}nextColor/=float(COUNT);
#endif
#if !defined(UI_DISTORTION)
nextColor=texture2D(tView1Ui,uvUI);
#endif
opacity=uView1Alpha;color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);
#endif
#ifdef OVERLAY_VIEW
opacity=uView2Alpha;
#if defined(ABOUT_MASK)
float maskNoise=getMaskNoise(tAboutViewMaskNoise,uvScreen,aspect,uAboutViewNoiseScale,uAboutViewNoiseOffset,uTime,uAboutViewMaskTransition,.5);float maskWhite=getMask(uvScreen,aspect,maskNoise,uAboutViewMaskTransition,0.15,0.0);maskWhite=mix(maskWhite,1.,smoothstep(3.1,3.2,uAboutViewMaskTransition));opacity*=maskWhite;
#endif
nextColor=texture2D(tView2Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uView2Alpha;uvUI=uv;nextColor=texture2D(tView2Ui,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);
#endif
gl_FragColor=color;}