// The scene's custom shader materials, exactly as the site created them:
// GLSL source and uniform values (glTF can't hold shader materials, so
// Scene1.tsx puts these back on the meshes with the same names).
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
  main: {
    vertexShader:
      "#define GLSLIFY 1\nattribute vec2 uv;attribute vec3 position;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1);}",
    fragmentShader:
      "precision highp float;\n#define GLSLIFY 1\nvec2 rotateUV(vec2 uv,float rotation){float mid=0.5;return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}vec2 rotateUV(vec2 uv,float rotation,vec2 mid){return vec2(cos(rotation)*(uv.x-mid.x)+sin(rotation)*(uv.y-mid.y)+mid.x,cos(rotation)*(uv.y-mid.y)-sin(rotation)*(uv.x-mid.x)+mid.y);}vec2 rotateUV(vec2 uv,float rotation,float mid){return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}float cremap(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}\n#ifndef PI\n#define PI 3.1416\n#endif\nfloat getMaskNoise(sampler2D tMaskNoise,vec2 uvScreen,float uAspect,float uNoiseScale,vec2 uNoiseOffset,float time,float progress,float stretch){float freq;float amp;float noise;float dirAngle=-atan(uAspect);vec2 uvMask1=uvScreen;uvMask1-=1.0;uvMask1*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask1+=1.0;uvMask1+=vec2(0.2,-0.3)+uNoiseOffset;uvMask1=rotateUV(uvMask1,dirAngle);uvMask1-=1.0;freq=70.*1.*uAspect;amp=.025*.2;uvMask1.x+=pow(sin(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.x+=pow(cos(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.y*=stretch;uvMask1+=1.0;uvMask1=rotateUV(uvMask1,-dirAngle);float noise1=texture2D(tMaskNoise,uvMask1).g;noise=noise1;vec2 uvMask2=uvScreen;uvMask2-=1.0;uvMask2*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask2+=1.0;uvMask2+=vec2(-0.2,0.3)+uNoiseOffset;uvMask2=rotateUV(uvMask2,dirAngle);uvMask2-=1.0;float coef=uAspect*.5;freq=70.*.025*coef;amp=10.*.025/coef;uvMask2.x+=pow(cos(uvMask2.y/uAspect*freq-.5*PI),1.)*amp;uvMask2.y*=stretch;uvMask2+=1.0;uvMask2=rotateUV(uvMask2,-dirAngle);float noise2=texture2D(tMaskNoise,uvMask2).g;noise=noise2;noise=(noise2+noise1)/2.0;return noise;}float getMask(vec2 uvScreen,float uAspect,float noise,float a,float t,float b){float cornerDist=length((uvScreen-vec2(1.0))/vec2(1.0,uAspect));cornerDist*=uAspect;float maskShape=smoothstep(a,a-.6+b,cornerDist);float coverShape=smoothstep(a-.0,a-.9,cornerDist);float noiseMaskShape=noise*maskShape+pow(coverShape,1.0)*.7;float mask=smoothstep(0.5,0.5+t,noiseMaskShape);return mask;}varying vec2 vUv;uniform float uTime;uniform vec2 uResolution;uniform vec3 uBaseColor;uniform sampler2D tPrevViewBg;uniform sampler2D tPrevViewUi;uniform float uPrevViewAlpha;uniform sampler2D tView1Bg;uniform sampler2D tView1Ui;uniform float uView1Alpha;uniform sampler2D tView2Bg;uniform sampler2D tView2Ui;uniform float uView2Alpha;uniform float uAboutViewMaskTransition;uniform sampler2D tAboutViewMaskNoise;uniform float uAboutViewNoiseScale;uniform vec2 uAboutViewNoiseOffset;uniform sampler2D tFluidFlowmap;void main(){vec2 uvScreen=gl_FragCoord.xy/uResolution;float aspect=uResolution.x/uResolution.y;vec4 color=vec4(uBaseColor,1.);vec4 nextColor;float opacity;vec2 uv=vUv;vec2 uvBG=uv;vec2 uvUI=uv;\n#ifdef PREV_VIEW\nopacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewBg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewUi,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\n#ifdef MAIN_VIEW\nopacity=uView1Alpha;nextColor=texture2D(tView1Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#if defined(UI_DISTORTION)\nvec3 fluid=texture2D(tFluidFlowmap,uvScreen).rgb;nextColor=vec4(0);const int COUNT=20;for(int i=0;i<COUNT;i++){uvUI-=fluid.rg*0.000007*.4;nextColor+=texture2D(tView1Ui,uvUI);}nextColor/=float(COUNT);\n#endif\n#if !defined(UI_DISTORTION)\nnextColor=texture2D(tView1Ui,uvUI);\n#endif\nopacity=uView1Alpha;color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\n#ifdef OVERLAY_VIEW\nopacity=uView2Alpha;\n#if defined(ABOUT_MASK)\nfloat maskNoise=getMaskNoise(tAboutViewMaskNoise,uvScreen,aspect,uAboutViewNoiseScale,uAboutViewNoiseOffset,uTime,uAboutViewMaskTransition,.5);float maskWhite=getMask(uvScreen,aspect,maskNoise,uAboutViewMaskTransition,0.15,0.0);maskWhite=mix(maskWhite,1.,smoothstep(3.1,3.2,uAboutViewMaskTransition));opacity*=maskWhite;\n#endif\nnextColor=texture2D(tView2Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uView2Alpha;uvUI=uv;nextColor=texture2D(tView2Ui,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\ngl_FragColor=color;}",
    uniforms: {
      uResolution: {
        array: [1440, 900],
      },
      uBaseColor: {
        color: 15263976,
      },
      uTime: 13.250099999904629,
      tPrevViewBg: null,
      tPrevViewUi: null,
      uPrevViewAlpha: 0,
      tView1Bg: null,
      tView1Ui: null,
      uView1Alpha: 0,
      tView2Bg: null,
      tView2Ui: null,
      uView2Alpha: 0,
      tAboutViewMaskNoise: {
        texture: "/webgl/global/noises/mask-noise.png",
      },
      uAboutViewMaskTransition: 3.2,
      uAboutViewNoiseScale: 0.63,
      uAboutViewNoiseOffset: {
        array: [-2.3, 0],
      },
      tFluidFlowmap: null,
    },
    transparent: true,
    side: 0,
    depthWrite: false,
    blending: 1,
  },
  mainOverPrev: {
    vertexShader:
      "#define GLSLIFY 1\nattribute vec2 uv;attribute vec3 position;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1);}",
    fragmentShader:
      "precision highp float;\n#define GLSLIFY 1\nvec2 rotateUV(vec2 uv,float rotation){float mid=0.5;return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}vec2 rotateUV(vec2 uv,float rotation,vec2 mid){return vec2(cos(rotation)*(uv.x-mid.x)+sin(rotation)*(uv.y-mid.y)+mid.x,cos(rotation)*(uv.y-mid.y)-sin(rotation)*(uv.x-mid.x)+mid.y);}vec2 rotateUV(vec2 uv,float rotation,float mid){return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}float cremap(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}\n#ifndef PI\n#define PI 3.1416\n#endif\nfloat getMaskNoise(sampler2D tMaskNoise,vec2 uvScreen,float uAspect,float uNoiseScale,vec2 uNoiseOffset,float time,float progress,float stretch){float freq;float amp;float noise;float dirAngle=-atan(uAspect);vec2 uvMask1=uvScreen;uvMask1-=1.0;uvMask1*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask1+=1.0;uvMask1+=vec2(0.2,-0.3)+uNoiseOffset;uvMask1=rotateUV(uvMask1,dirAngle);uvMask1-=1.0;freq=70.*1.*uAspect;amp=.025*.2;uvMask1.x+=pow(sin(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.x+=pow(cos(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.y*=stretch;uvMask1+=1.0;uvMask1=rotateUV(uvMask1,-dirAngle);float noise1=texture2D(tMaskNoise,uvMask1).g;noise=noise1;vec2 uvMask2=uvScreen;uvMask2-=1.0;uvMask2*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask2+=1.0;uvMask2+=vec2(-0.2,0.3)+uNoiseOffset;uvMask2=rotateUV(uvMask2,dirAngle);uvMask2-=1.0;float coef=uAspect*.5;freq=70.*.025*coef;amp=10.*.025/coef;uvMask2.x+=pow(cos(uvMask2.y/uAspect*freq-.5*PI),1.)*amp;uvMask2.y*=stretch;uvMask2+=1.0;uvMask2=rotateUV(uvMask2,-dirAngle);float noise2=texture2D(tMaskNoise,uvMask2).g;noise=noise2;noise=(noise2+noise1)/2.0;return noise;}float getMask(vec2 uvScreen,float uAspect,float noise,float a,float t,float b){float cornerDist=length((uvScreen-vec2(1.0))/vec2(1.0,uAspect));cornerDist*=uAspect;float maskShape=smoothstep(a,a-.6+b,cornerDist);float coverShape=smoothstep(a-.0,a-.9,cornerDist);float noiseMaskShape=noise*maskShape+pow(coverShape,1.0)*.7;float mask=smoothstep(0.5,0.5+t,noiseMaskShape);return mask;}varying vec2 vUv;uniform float uTime;uniform vec2 uResolution;uniform vec3 uBaseColor;uniform sampler2D tPrevViewBg;uniform sampler2D tPrevViewUi;uniform float uPrevViewAlpha;uniform sampler2D tView1Bg;uniform sampler2D tView1Ui;uniform float uView1Alpha;uniform sampler2D tView2Bg;uniform sampler2D tView2Ui;uniform float uView2Alpha;uniform float uAboutViewMaskTransition;uniform sampler2D tAboutViewMaskNoise;uniform float uAboutViewNoiseScale;uniform vec2 uAboutViewNoiseOffset;uniform sampler2D tFluidFlowmap;void main(){vec2 uvScreen=gl_FragCoord.xy/uResolution;float aspect=uResolution.x/uResolution.y;vec4 color=vec4(uBaseColor,1.);vec4 nextColor;float opacity;vec2 uv=vUv;vec2 uvBG=uv;vec2 uvUI=uv;\n#ifdef PREV_VIEW\nopacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewBg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewUi,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\n#ifdef MAIN_VIEW\nopacity=uView1Alpha;nextColor=texture2D(tView1Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#if defined(UI_DISTORTION)\nvec3 fluid=texture2D(tFluidFlowmap,uvScreen).rgb;nextColor=vec4(0);const int COUNT=20;for(int i=0;i<COUNT;i++){uvUI-=fluid.rg*0.000007*.4;nextColor+=texture2D(tView1Ui,uvUI);}nextColor/=float(COUNT);\n#endif\n#if !defined(UI_DISTORTION)\nnextColor=texture2D(tView1Ui,uvUI);\n#endif\nopacity=uView1Alpha;color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\n#ifdef OVERLAY_VIEW\nopacity=uView2Alpha;\n#if defined(ABOUT_MASK)\nfloat maskNoise=getMaskNoise(tAboutViewMaskNoise,uvScreen,aspect,uAboutViewNoiseScale,uAboutViewNoiseOffset,uTime,uAboutViewMaskTransition,.5);float maskWhite=getMask(uvScreen,aspect,maskNoise,uAboutViewMaskTransition,0.15,0.0);maskWhite=mix(maskWhite,1.,smoothstep(3.1,3.2,uAboutViewMaskTransition));opacity*=maskWhite;\n#endif\nnextColor=texture2D(tView2Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uView2Alpha;uvUI=uv;nextColor=texture2D(tView2Ui,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\ngl_FragColor=color;}",
    uniforms: {
      uResolution: {
        array: [1440, 900],
      },
      uBaseColor: {
        color: 15263976,
      },
      uTime: 13.250099999904629,
      tPrevViewBg: null,
      tPrevViewUi: null,
      uPrevViewAlpha: 0,
      tView1Bg: null,
      tView1Ui: null,
      uView1Alpha: 0,
      tView2Bg: null,
      tView2Ui: null,
      uView2Alpha: 0,
      tAboutViewMaskNoise: {
        texture: "/webgl/global/noises/mask-noise.png",
      },
      uAboutViewMaskTransition: 3.2,
      uAboutViewNoiseScale: 0.63,
      uAboutViewNoiseOffset: {
        array: [-2.3, 0],
      },
      tFluidFlowmap: null,
    },
    transparent: true,
    side: 0,
    depthWrite: false,
    blending: 1,
  },
  prev: {
    vertexShader:
      "#define GLSLIFY 1\nattribute vec2 uv;attribute vec3 position;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1);}",
    fragmentShader:
      "precision highp float;\n#define GLSLIFY 1\nvec2 rotateUV(vec2 uv,float rotation){float mid=0.5;return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}vec2 rotateUV(vec2 uv,float rotation,vec2 mid){return vec2(cos(rotation)*(uv.x-mid.x)+sin(rotation)*(uv.y-mid.y)+mid.x,cos(rotation)*(uv.y-mid.y)-sin(rotation)*(uv.x-mid.x)+mid.y);}vec2 rotateUV(vec2 uv,float rotation,float mid){return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}float cremap(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}\n#ifndef PI\n#define PI 3.1416\n#endif\nfloat getMaskNoise(sampler2D tMaskNoise,vec2 uvScreen,float uAspect,float uNoiseScale,vec2 uNoiseOffset,float time,float progress,float stretch){float freq;float amp;float noise;float dirAngle=-atan(uAspect);vec2 uvMask1=uvScreen;uvMask1-=1.0;uvMask1*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask1+=1.0;uvMask1+=vec2(0.2,-0.3)+uNoiseOffset;uvMask1=rotateUV(uvMask1,dirAngle);uvMask1-=1.0;freq=70.*1.*uAspect;amp=.025*.2;uvMask1.x+=pow(sin(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.x+=pow(cos(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.y*=stretch;uvMask1+=1.0;uvMask1=rotateUV(uvMask1,-dirAngle);float noise1=texture2D(tMaskNoise,uvMask1).g;noise=noise1;vec2 uvMask2=uvScreen;uvMask2-=1.0;uvMask2*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask2+=1.0;uvMask2+=vec2(-0.2,0.3)+uNoiseOffset;uvMask2=rotateUV(uvMask2,dirAngle);uvMask2-=1.0;float coef=uAspect*.5;freq=70.*.025*coef;amp=10.*.025/coef;uvMask2.x+=pow(cos(uvMask2.y/uAspect*freq-.5*PI),1.)*amp;uvMask2.y*=stretch;uvMask2+=1.0;uvMask2=rotateUV(uvMask2,-dirAngle);float noise2=texture2D(tMaskNoise,uvMask2).g;noise=noise2;noise=(noise2+noise1)/2.0;return noise;}float getMask(vec2 uvScreen,float uAspect,float noise,float a,float t,float b){float cornerDist=length((uvScreen-vec2(1.0))/vec2(1.0,uAspect));cornerDist*=uAspect;float maskShape=smoothstep(a,a-.6+b,cornerDist);float coverShape=smoothstep(a-.0,a-.9,cornerDist);float noiseMaskShape=noise*maskShape+pow(coverShape,1.0)*.7;float mask=smoothstep(0.5,0.5+t,noiseMaskShape);return mask;}varying vec2 vUv;uniform float uTime;uniform vec2 uResolution;uniform vec3 uBaseColor;uniform sampler2D tPrevViewBg;uniform sampler2D tPrevViewUi;uniform float uPrevViewAlpha;uniform sampler2D tView1Bg;uniform sampler2D tView1Ui;uniform float uView1Alpha;uniform sampler2D tView2Bg;uniform sampler2D tView2Ui;uniform float uView2Alpha;uniform float uAboutViewMaskTransition;uniform sampler2D tAboutViewMaskNoise;uniform float uAboutViewNoiseScale;uniform vec2 uAboutViewNoiseOffset;uniform sampler2D tFluidFlowmap;void main(){vec2 uvScreen=gl_FragCoord.xy/uResolution;float aspect=uResolution.x/uResolution.y;vec4 color=vec4(uBaseColor,1.);vec4 nextColor;float opacity;vec2 uv=vUv;vec2 uvBG=uv;vec2 uvUI=uv;\n#ifdef PREV_VIEW\nopacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewBg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewUi,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\n#ifdef MAIN_VIEW\nopacity=uView1Alpha;nextColor=texture2D(tView1Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#if defined(UI_DISTORTION)\nvec3 fluid=texture2D(tFluidFlowmap,uvScreen).rgb;nextColor=vec4(0);const int COUNT=20;for(int i=0;i<COUNT;i++){uvUI-=fluid.rg*0.000007*.4;nextColor+=texture2D(tView1Ui,uvUI);}nextColor/=float(COUNT);\n#endif\n#if !defined(UI_DISTORTION)\nnextColor=texture2D(tView1Ui,uvUI);\n#endif\nopacity=uView1Alpha;color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\n#ifdef OVERLAY_VIEW\nopacity=uView2Alpha;\n#if defined(ABOUT_MASK)\nfloat maskNoise=getMaskNoise(tAboutViewMaskNoise,uvScreen,aspect,uAboutViewNoiseScale,uAboutViewNoiseOffset,uTime,uAboutViewMaskTransition,.5);float maskWhite=getMask(uvScreen,aspect,maskNoise,uAboutViewMaskTransition,0.15,0.0);maskWhite=mix(maskWhite,1.,smoothstep(3.1,3.2,uAboutViewMaskTransition));opacity*=maskWhite;\n#endif\nnextColor=texture2D(tView2Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uView2Alpha;uvUI=uv;nextColor=texture2D(tView2Ui,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\ngl_FragColor=color;}",
    uniforms: {
      uResolution: {
        array: [1440, 900],
      },
      uBaseColor: {
        color: 15263976,
      },
      uTime: 13.250099999904629,
      tPrevViewBg: null,
      tPrevViewUi: null,
      uPrevViewAlpha: 0,
      tView1Bg: null,
      tView1Ui: null,
      uView1Alpha: 0,
      tView2Bg: null,
      tView2Ui: null,
      uView2Alpha: 0,
      tAboutViewMaskNoise: {
        texture: "/webgl/global/noises/mask-noise.png",
      },
      uAboutViewMaskTransition: 3.2,
      uAboutViewNoiseScale: 0.63,
      uAboutViewNoiseOffset: {
        array: [-2.3, 0],
      },
      tFluidFlowmap: null,
    },
    transparent: true,
    side: 0,
    depthWrite: false,
    blending: 1,
  },
  overlay: {
    vertexShader:
      "#define GLSLIFY 1\nattribute vec2 uv;attribute vec3 position;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1);}",
    fragmentShader:
      "precision highp float;\n#define GLSLIFY 1\nvec2 rotateUV(vec2 uv,float rotation){float mid=0.5;return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}vec2 rotateUV(vec2 uv,float rotation,vec2 mid){return vec2(cos(rotation)*(uv.x-mid.x)+sin(rotation)*(uv.y-mid.y)+mid.x,cos(rotation)*(uv.y-mid.y)-sin(rotation)*(uv.x-mid.x)+mid.y);}vec2 rotateUV(vec2 uv,float rotation,float mid){return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}float cremap(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}\n#ifndef PI\n#define PI 3.1416\n#endif\nfloat getMaskNoise(sampler2D tMaskNoise,vec2 uvScreen,float uAspect,float uNoiseScale,vec2 uNoiseOffset,float time,float progress,float stretch){float freq;float amp;float noise;float dirAngle=-atan(uAspect);vec2 uvMask1=uvScreen;uvMask1-=1.0;uvMask1*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask1+=1.0;uvMask1+=vec2(0.2,-0.3)+uNoiseOffset;uvMask1=rotateUV(uvMask1,dirAngle);uvMask1-=1.0;freq=70.*1.*uAspect;amp=.025*.2;uvMask1.x+=pow(sin(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.x+=pow(cos(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.y*=stretch;uvMask1+=1.0;uvMask1=rotateUV(uvMask1,-dirAngle);float noise1=texture2D(tMaskNoise,uvMask1).g;noise=noise1;vec2 uvMask2=uvScreen;uvMask2-=1.0;uvMask2*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask2+=1.0;uvMask2+=vec2(-0.2,0.3)+uNoiseOffset;uvMask2=rotateUV(uvMask2,dirAngle);uvMask2-=1.0;float coef=uAspect*.5;freq=70.*.025*coef;amp=10.*.025/coef;uvMask2.x+=pow(cos(uvMask2.y/uAspect*freq-.5*PI),1.)*amp;uvMask2.y*=stretch;uvMask2+=1.0;uvMask2=rotateUV(uvMask2,-dirAngle);float noise2=texture2D(tMaskNoise,uvMask2).g;noise=noise2;noise=(noise2+noise1)/2.0;return noise;}float getMask(vec2 uvScreen,float uAspect,float noise,float a,float t,float b){float cornerDist=length((uvScreen-vec2(1.0))/vec2(1.0,uAspect));cornerDist*=uAspect;float maskShape=smoothstep(a,a-.6+b,cornerDist);float coverShape=smoothstep(a-.0,a-.9,cornerDist);float noiseMaskShape=noise*maskShape+pow(coverShape,1.0)*.7;float mask=smoothstep(0.5,0.5+t,noiseMaskShape);return mask;}varying vec2 vUv;uniform float uTime;uniform vec2 uResolution;uniform vec3 uBaseColor;uniform sampler2D tPrevViewBg;uniform sampler2D tPrevViewUi;uniform float uPrevViewAlpha;uniform sampler2D tView1Bg;uniform sampler2D tView1Ui;uniform float uView1Alpha;uniform sampler2D tView2Bg;uniform sampler2D tView2Ui;uniform float uView2Alpha;uniform float uAboutViewMaskTransition;uniform sampler2D tAboutViewMaskNoise;uniform float uAboutViewNoiseScale;uniform vec2 uAboutViewNoiseOffset;uniform sampler2D tFluidFlowmap;void main(){vec2 uvScreen=gl_FragCoord.xy/uResolution;float aspect=uResolution.x/uResolution.y;vec4 color=vec4(uBaseColor,1.);vec4 nextColor;float opacity;vec2 uv=vUv;vec2 uvBG=uv;vec2 uvUI=uv;\n#ifdef PREV_VIEW\nopacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewBg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewUi,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\n#ifdef MAIN_VIEW\nopacity=uView1Alpha;nextColor=texture2D(tView1Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#if defined(UI_DISTORTION)\nvec3 fluid=texture2D(tFluidFlowmap,uvScreen).rgb;nextColor=vec4(0);const int COUNT=20;for(int i=0;i<COUNT;i++){uvUI-=fluid.rg*0.000007*.4;nextColor+=texture2D(tView1Ui,uvUI);}nextColor/=float(COUNT);\n#endif\n#if !defined(UI_DISTORTION)\nnextColor=texture2D(tView1Ui,uvUI);\n#endif\nopacity=uView1Alpha;color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\n#ifdef OVERLAY_VIEW\nopacity=uView2Alpha;\n#if defined(ABOUT_MASK)\nfloat maskNoise=getMaskNoise(tAboutViewMaskNoise,uvScreen,aspect,uAboutViewNoiseScale,uAboutViewNoiseOffset,uTime,uAboutViewMaskTransition,.5);float maskWhite=getMask(uvScreen,aspect,maskNoise,uAboutViewMaskTransition,0.15,0.0);maskWhite=mix(maskWhite,1.,smoothstep(3.1,3.2,uAboutViewMaskTransition));opacity*=maskWhite;\n#endif\nnextColor=texture2D(tView2Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uView2Alpha;uvUI=uv;nextColor=texture2D(tView2Ui,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\ngl_FragColor=color;}",
    uniforms: {
      uResolution: {
        array: [1440, 900],
      },
      uBaseColor: {
        color: 15263976,
      },
      uTime: 13.250099999904629,
      tPrevViewBg: null,
      tPrevViewUi: null,
      uPrevViewAlpha: 0,
      tView1Bg: null,
      tView1Ui: null,
      uView1Alpha: 0,
      tView2Bg: null,
      tView2Ui: null,
      uView2Alpha: 0,
      tAboutViewMaskNoise: {
        texture: "/webgl/global/noises/mask-noise.png",
      },
      uAboutViewMaskTransition: 3.2,
      uAboutViewNoiseScale: 0.63,
      uAboutViewNoiseOffset: {
        array: [-2.3, 0],
      },
      tFluidFlowmap: null,
    },
    transparent: true,
    side: 0,
    depthWrite: false,
    blending: 1,
  },
  overlayOverMain: {
    vertexShader:
      "#define GLSLIFY 1\nattribute vec2 uv;attribute vec3 position;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1);}",
    fragmentShader:
      "precision highp float;\n#define GLSLIFY 1\nvec2 rotateUV(vec2 uv,float rotation){float mid=0.5;return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}vec2 rotateUV(vec2 uv,float rotation,vec2 mid){return vec2(cos(rotation)*(uv.x-mid.x)+sin(rotation)*(uv.y-mid.y)+mid.x,cos(rotation)*(uv.y-mid.y)-sin(rotation)*(uv.x-mid.x)+mid.y);}vec2 rotateUV(vec2 uv,float rotation,float mid){return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}float cremap(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}\n#ifndef PI\n#define PI 3.1416\n#endif\nfloat getMaskNoise(sampler2D tMaskNoise,vec2 uvScreen,float uAspect,float uNoiseScale,vec2 uNoiseOffset,float time,float progress,float stretch){float freq;float amp;float noise;float dirAngle=-atan(uAspect);vec2 uvMask1=uvScreen;uvMask1-=1.0;uvMask1*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask1+=1.0;uvMask1+=vec2(0.2,-0.3)+uNoiseOffset;uvMask1=rotateUV(uvMask1,dirAngle);uvMask1-=1.0;freq=70.*1.*uAspect;amp=.025*.2;uvMask1.x+=pow(sin(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.x+=pow(cos(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.y*=stretch;uvMask1+=1.0;uvMask1=rotateUV(uvMask1,-dirAngle);float noise1=texture2D(tMaskNoise,uvMask1).g;noise=noise1;vec2 uvMask2=uvScreen;uvMask2-=1.0;uvMask2*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask2+=1.0;uvMask2+=vec2(-0.2,0.3)+uNoiseOffset;uvMask2=rotateUV(uvMask2,dirAngle);uvMask2-=1.0;float coef=uAspect*.5;freq=70.*.025*coef;amp=10.*.025/coef;uvMask2.x+=pow(cos(uvMask2.y/uAspect*freq-.5*PI),1.)*amp;uvMask2.y*=stretch;uvMask2+=1.0;uvMask2=rotateUV(uvMask2,-dirAngle);float noise2=texture2D(tMaskNoise,uvMask2).g;noise=noise2;noise=(noise2+noise1)/2.0;return noise;}float getMask(vec2 uvScreen,float uAspect,float noise,float a,float t,float b){float cornerDist=length((uvScreen-vec2(1.0))/vec2(1.0,uAspect));cornerDist*=uAspect;float maskShape=smoothstep(a,a-.6+b,cornerDist);float coverShape=smoothstep(a-.0,a-.9,cornerDist);float noiseMaskShape=noise*maskShape+pow(coverShape,1.0)*.7;float mask=smoothstep(0.5,0.5+t,noiseMaskShape);return mask;}varying vec2 vUv;uniform float uTime;uniform vec2 uResolution;uniform vec3 uBaseColor;uniform sampler2D tPrevViewBg;uniform sampler2D tPrevViewUi;uniform float uPrevViewAlpha;uniform sampler2D tView1Bg;uniform sampler2D tView1Ui;uniform float uView1Alpha;uniform sampler2D tView2Bg;uniform sampler2D tView2Ui;uniform float uView2Alpha;uniform float uAboutViewMaskTransition;uniform sampler2D tAboutViewMaskNoise;uniform float uAboutViewNoiseScale;uniform vec2 uAboutViewNoiseOffset;uniform sampler2D tFluidFlowmap;void main(){vec2 uvScreen=gl_FragCoord.xy/uResolution;float aspect=uResolution.x/uResolution.y;vec4 color=vec4(uBaseColor,1.);vec4 nextColor;float opacity;vec2 uv=vUv;vec2 uvBG=uv;vec2 uvUI=uv;\n#ifdef PREV_VIEW\nopacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewBg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewUi,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\n#ifdef MAIN_VIEW\nopacity=uView1Alpha;nextColor=texture2D(tView1Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#if defined(UI_DISTORTION)\nvec3 fluid=texture2D(tFluidFlowmap,uvScreen).rgb;nextColor=vec4(0);const int COUNT=20;for(int i=0;i<COUNT;i++){uvUI-=fluid.rg*0.000007*.4;nextColor+=texture2D(tView1Ui,uvUI);}nextColor/=float(COUNT);\n#endif\n#if !defined(UI_DISTORTION)\nnextColor=texture2D(tView1Ui,uvUI);\n#endif\nopacity=uView1Alpha;color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\n#ifdef OVERLAY_VIEW\nopacity=uView2Alpha;\n#if defined(ABOUT_MASK)\nfloat maskNoise=getMaskNoise(tAboutViewMaskNoise,uvScreen,aspect,uAboutViewNoiseScale,uAboutViewNoiseOffset,uTime,uAboutViewMaskTransition,.5);float maskWhite=getMask(uvScreen,aspect,maskNoise,uAboutViewMaskTransition,0.15,0.0);maskWhite=mix(maskWhite,1.,smoothstep(3.1,3.2,uAboutViewMaskTransition));opacity*=maskWhite;\n#endif\nnextColor=texture2D(tView2Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uView2Alpha;uvUI=uv;nextColor=texture2D(tView2Ui,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\ngl_FragColor=color;}",
    uniforms: {
      uResolution: {
        array: [1440, 900],
      },
      uBaseColor: {
        color: 15263976,
      },
      uTime: 13.250099999904629,
      tPrevViewBg: null,
      tPrevViewUi: null,
      uPrevViewAlpha: 0,
      tView1Bg: null,
      tView1Ui: null,
      uView1Alpha: 0,
      tView2Bg: null,
      tView2Ui: null,
      uView2Alpha: 0,
      tAboutViewMaskNoise: {
        texture: "/webgl/global/noises/mask-noise.png",
      },
      uAboutViewMaskTransition: 3.2,
      uAboutViewNoiseScale: 0.63,
      uAboutViewNoiseOffset: {
        array: [-2.3, 0],
      },
      tFluidFlowmap: null,
    },
    transparent: true,
    side: 0,
    depthWrite: false,
    blending: 1,
  },
  overlayOverPrev: {
    vertexShader:
      "#define GLSLIFY 1\nattribute vec2 uv;attribute vec3 position;varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1);}",
    fragmentShader:
      "precision highp float;\n#define GLSLIFY 1\nvec2 rotateUV(vec2 uv,float rotation){float mid=0.5;return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}vec2 rotateUV(vec2 uv,float rotation,vec2 mid){return vec2(cos(rotation)*(uv.x-mid.x)+sin(rotation)*(uv.y-mid.y)+mid.x,cos(rotation)*(uv.y-mid.y)-sin(rotation)*(uv.x-mid.x)+mid.y);}vec2 rotateUV(vec2 uv,float rotation,float mid){return vec2(cos(rotation)*(uv.x-mid)+sin(rotation)*(uv.y-mid)+mid,cos(rotation)*(uv.y-mid)-sin(rotation)*(uv.x-mid)+mid);}float cremap(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}\n#ifndef PI\n#define PI 3.1416\n#endif\nfloat getMaskNoise(sampler2D tMaskNoise,vec2 uvScreen,float uAspect,float uNoiseScale,vec2 uNoiseOffset,float time,float progress,float stretch){float freq;float amp;float noise;float dirAngle=-atan(uAspect);vec2 uvMask1=uvScreen;uvMask1-=1.0;uvMask1*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask1+=1.0;uvMask1+=vec2(0.2,-0.3)+uNoiseOffset;uvMask1=rotateUV(uvMask1,dirAngle);uvMask1-=1.0;freq=70.*1.*uAspect;amp=.025*.2;uvMask1.x+=pow(sin(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.x+=pow(cos(uvMask1.y/uAspect*freq+time*1.),1.)*amp;uvMask1.y*=stretch;uvMask1+=1.0;uvMask1=rotateUV(uvMask1,-dirAngle);float noise1=texture2D(tMaskNoise,uvMask1).g;noise=noise1;vec2 uvMask2=uvScreen;uvMask2-=1.0;uvMask2*=vec2(uAspect,1.0)*0.4*uNoiseScale*1.;uvMask2+=1.0;uvMask2+=vec2(-0.2,0.3)+uNoiseOffset;uvMask2=rotateUV(uvMask2,dirAngle);uvMask2-=1.0;float coef=uAspect*.5;freq=70.*.025*coef;amp=10.*.025/coef;uvMask2.x+=pow(cos(uvMask2.y/uAspect*freq-.5*PI),1.)*amp;uvMask2.y*=stretch;uvMask2+=1.0;uvMask2=rotateUV(uvMask2,-dirAngle);float noise2=texture2D(tMaskNoise,uvMask2).g;noise=noise2;noise=(noise2+noise1)/2.0;return noise;}float getMask(vec2 uvScreen,float uAspect,float noise,float a,float t,float b){float cornerDist=length((uvScreen-vec2(1.0))/vec2(1.0,uAspect));cornerDist*=uAspect;float maskShape=smoothstep(a,a-.6+b,cornerDist);float coverShape=smoothstep(a-.0,a-.9,cornerDist);float noiseMaskShape=noise*maskShape+pow(coverShape,1.0)*.7;float mask=smoothstep(0.5,0.5+t,noiseMaskShape);return mask;}varying vec2 vUv;uniform float uTime;uniform vec2 uResolution;uniform vec3 uBaseColor;uniform sampler2D tPrevViewBg;uniform sampler2D tPrevViewUi;uniform float uPrevViewAlpha;uniform sampler2D tView1Bg;uniform sampler2D tView1Ui;uniform float uView1Alpha;uniform sampler2D tView2Bg;uniform sampler2D tView2Ui;uniform float uView2Alpha;uniform float uAboutViewMaskTransition;uniform sampler2D tAboutViewMaskNoise;uniform float uAboutViewNoiseScale;uniform vec2 uAboutViewNoiseOffset;uniform sampler2D tFluidFlowmap;void main(){vec2 uvScreen=gl_FragCoord.xy/uResolution;float aspect=uResolution.x/uResolution.y;vec4 color=vec4(uBaseColor,1.);vec4 nextColor;float opacity;vec2 uv=vUv;vec2 uvBG=uv;vec2 uvUI=uv;\n#ifdef PREV_VIEW\nopacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewBg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uPrevViewAlpha;nextColor=texture2D(tPrevViewUi,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\n#ifdef MAIN_VIEW\nopacity=uView1Alpha;nextColor=texture2D(tView1Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#if defined(UI_DISTORTION)\nvec3 fluid=texture2D(tFluidFlowmap,uvScreen).rgb;nextColor=vec4(0);const int COUNT=20;for(int i=0;i<COUNT;i++){uvUI-=fluid.rg*0.000007*.4;nextColor+=texture2D(tView1Ui,uvUI);}nextColor/=float(COUNT);\n#endif\n#if !defined(UI_DISTORTION)\nnextColor=texture2D(tView1Ui,uvUI);\n#endif\nopacity=uView1Alpha;color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\n#ifdef OVERLAY_VIEW\nopacity=uView2Alpha;\n#if defined(ABOUT_MASK)\nfloat maskNoise=getMaskNoise(tAboutViewMaskNoise,uvScreen,aspect,uAboutViewNoiseScale,uAboutViewNoiseOffset,uTime,uAboutViewMaskTransition,.5);float maskWhite=getMask(uvScreen,aspect,maskNoise,uAboutViewMaskTransition,0.15,0.0);maskWhite=mix(maskWhite,1.,smoothstep(3.1,3.2,uAboutViewMaskTransition));opacity*=maskWhite;\n#endif\nnextColor=texture2D(tView2Bg,uvBG);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);opacity=uView2Alpha;uvUI=uv;nextColor=texture2D(tView2Ui,uvUI);color.rgb=mix(color.rgb,nextColor.rgb,nextColor.a*opacity);\n#endif\ngl_FragColor=color;}",
    uniforms: {
      uResolution: {
        array: [1440, 900],
      },
      uBaseColor: {
        color: 15263976,
      },
      uTime: 13.250099999904629,
      tPrevViewBg: null,
      tPrevViewUi: null,
      uPrevViewAlpha: 0,
      tView1Bg: null,
      tView1Ui: null,
      uView1Alpha: 0,
      tView2Bg: null,
      tView2Ui: null,
      uView2Alpha: 0,
      tAboutViewMaskNoise: {
        texture: "/webgl/global/noises/mask-noise.png",
      },
      uAboutViewMaskTransition: 3.2,
      uAboutViewNoiseScale: 0.63,
      uAboutViewNoiseOffset: {
        array: [-2.3, 0],
      },
      tFluidFlowmap: null,
    },
    transparent: true,
    side: 0,
    depthWrite: false,
    blending: 1,
  },
  mesh_7: {
    vertexShader:
      "#define GLSLIFY 1\nuniform vec4 uMeshSize;float remap(float value,float start1,float stop1,float start2,float stop2){return start2+(stop2-start2)*((value-start1)/(stop1-start1));}void main(){vec2 pos=position.xy;pos.x=remap(pos.x,-1.,1.,uMeshSize.x,uMeshSize.z);pos.y=remap(pos.y,-1.,1.,uMeshSize.y,uMeshSize.w);gl_Position=vec4(pos,1.0,1.0);}",
    fragmentShader:
      "#define GLSLIFY 1\nuniform float uLoadProgress;uniform float uFadeProgress;uniform float uTime;uniform vec2 uResolution;uniform vec2 uPosition;uniform vec3 uColor;uniform float uWidth;uniform float uDpr;float cremap(float value,float start1,float stop1,float start2,float stop2){float r=start2+(stop2-start2)*((value-start1)/(stop1-start1));return clamp(r,min(start2,stop2),max(start2,stop2));}float line_segment(in vec2 p,in vec2 a,in vec2 b){vec2 ba=b-a;vec2 pa=p-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-h*ba);}float smin(float a,float b,float k){float h=clamp(0.5+0.5*(a-b)/k,0.0,1.0);return mix(a,b,h)-k*h*(1.0-h);}float drawBlurryLine(vec2 uv,float offset){float dpr=uDpr==1. ? 2. : 1.;float pixel=1./(uResolution.y*dpr);float oscillationTime=uTime*OSCILLATION_SPEED;float fumeTime=uTime*FUME_SPEED;float lineProgress=uLoadProgress;float fadeProgress=uFadeProgress;float width=uWidth*lineProgress;float top=uPosition.y;float left=uPosition.x;vec2 leftPoint=vec2(left,top);vec2 rightPoint=leftPoint+vec2(width,0.);float distOnLine=cremap(length(uv.x-rightPoint.x)+(fadeProgress-0.5)*2.*width,0.,width,0.,1.);if(uDpr==1.){if(round(uResolution.y/2.)==uResolution.y/2.){uv.y=round(uv.y*uResolution.y)/uResolution.y;}else{uv.y+=pixel*.5;}}vec2 noiseUv=(uv+uv.x*-3.)*0.1+vec2(3.,1.)*0.01*fumeTime+(cos(uv.x+fumeTime*0.05)+1.)*0.1;vec3 noise=sin(vec3(noiseUv*100.,fumeTime*0.03)+cos(noiseUv.x*56.48+fumeTime*0.02)*0.9+sin(noiseUv.y*125.)*2.);float blur=distOnLine*step(top+pixel,uv.y)*step(0.3,lineProgress)*0.;vec2 lineUv=uv+vec2(0.,mix(noise.r,noise.g,noise.b))*blur*0.05;float line=line_segment(lineUv,leftPoint+vec2(0.1,0.)*blur,rightPoint-vec2(0.1,0.)*blur)-pixel;float blurSize=pixel+cremap(blur,0.,1.,0.,0.2);float blurredLine=cremap(line,0.,blurSize*0.5,1.,0.);float thickNoise=(abs(noise.r)+abs(noise.b)+abs(noise.g))/3.;blurredLine=smin(blurredLine,1.-pow(blur,thickNoise),0.8);blurredLine*=mix((1.-distOnLine),1.,blur);return blurredLine;}void main(){float alpha=.2;vec2 uv=gl_FragCoord.xy/uResolution;gl_FragColor=vec4(uv.x,uv.y,1.,1.);float blurredLine=0.;blurredLine+=drawBlurryLine(uv,(OSCILLATION_STRENGTH+0.0)*0.1)*(2./8.);blurredLine+=drawBlurryLine(uv,(OSCILLATION_STRENGTH+0.1)*0.1)*(4./8.);blurredLine+=drawBlurryLine(uv,(OSCILLATION_STRENGTH+0.3)*0.1)*(2./8.);gl_FragColor=vec4(uColor.rgb,blurredLine*alpha);}",
    uniforms: {
      uDpr: 1,
      uResolution: {
        array: [1440, 900],
      },
      uColor: {
        color: 0,
      },
      uLoadProgress: 0,
      uFadeProgress: 0,
      uTime: 13.250199999809261,
      uMeshSize: {
        array: [-0.9, -0.1, 0.9, 0.5],
      },
      uPosition: {
        array: [0.34073350694444443, 0.5],
      },
      uWidth: 0.40092230902777776,
    },
    transparent: true,
    side: 0,
    depthWrite: false,
    blending: 1,
  },
};
