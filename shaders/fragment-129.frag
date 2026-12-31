#define GLSLIFY 1
varying vec2 vUv;uniform float uRatio;uniform float uTime;uniform float uShockwaveProgress;uniform float uPaintingRatio;uniform vec2 uResolution;uniform vec2 uMouse;uniform vec3 uColor;uniform vec3 uRandomColor;uniform vec3 uRandomColor2;uniform vec3 uRandomColor3;uniform vec3 uRandomColor4;uniform sampler2D tPainting;uniform sampler2D tSimulation;uniform sampler2D tFishRT;uniform sampler2D tNoiseTexture;
#ifndef lt
#define lt(x, y) (1.0 - step(y, x))
#endif
#ifndef ge
#define ge(x, y) step(y, x)
#endif
#ifndef lt
#define lt(x, y) (1.0 - step(y, x))
#endif
#ifndef ge
#define ge(x, y) step(y, x)
#endif
vec2 getTextureCoverUv(vec2 baseUv,vec2 resolution,vec2 textureInfos,vec2 textureScale){vec2 uv=baseUv;vec2 scale=textureScale;vec2 offset=vec2(0.);float textureRatio=resolution.x/resolution.y;float imageRatio=textureInfos.x/textureInfos.y;float diffRatio=imageRatio/textureRatio;scale.x*=lt(diffRatio,1.)+ge(diffRatio,1.)*diffRatio;scale.y*=lt(diffRatio,1.)/diffRatio+ge(diffRatio,1.);offset.x+=(scale.x-1.0)*0.5;offset.y+=(scale.y-1.0)*0.5;uv/=scale;uv+=offset/scale;return uv;}float circle(in vec2 _st,in float _radius,in float blurriness){vec2 dist=_st;return smoothstep(_radius-(_radius*blurriness),_radius+(_radius*blurriness),dot(dist,dist)*4.0);}vec3 pal(in float t,in vec3 a,in vec3 b,in vec3 c,in vec3 d){return a+b*cos(6.283185*(c*t+d));}void main(){vec2 simulationUv=vUv;simulationUv.y=1.-simulationUv.y;simulationUv-=0.5;if(uRatio>1.){simulationUv.y/=uRatio;}else{simulationUv.x*=uRatio;}simulationUv+=0.5;vec4 data=texture2D(tSimulation,simulationUv);vec4 backgroundColor=vec4(244./255.);vec2 vel=data.xy;float len=length(vel);float clampedLength=smoothstep(0.,1.0,length(vel));float noise=texture2D(tNoiseTexture,(vUv*3.)+uTime*0.1).r;float scale=0.015;float freq=15.;float speed=10.;float strength=1.;float fishWavesStrength=0.025;float dropOff=1.;float duration=1.;float initialStrength=3.;float fallOffStrength=1.;vec2 mouse=uMouse*-0.5;mouse.x*=uRatio;vec2 shockwaveUvs=gl_FragCoord.xy/uResolution-vec2(0.5);shockwaveUvs.x*=uRatio;vec2 circlePos=(shockwaveUvs+mouse);float dist=circle(circlePos,scale,2.);float depth=cos(((dist*freq))-uShockwaveProgress*speed);if(dist>dropOff){depth=0.;}else{depth*=dropOff-dist;}float fallOff=uShockwaveProgress;depth*=1.-fallOff;depth*=smoothstep(1.-fallOff*(duration*initialStrength),1.,1.-dist);depth*=smoothstep(0.,fallOff*(duration*fallOffStrength),dist);vec3 ripples=vec3(depth)*strength;vec2 wavyPaintingUv=(vUv+(vel)*0.005)-abs(normalize(shockwaveUvs))*-depth*fishWavesStrength;vec4 fishTextureDeformed=texture2D(tFishRT,wavyPaintingUv);vec3 gradientRandomColor=pal(smoothstep(0.,1.,length(vUv-0.5))+clampedLength,uRandomColor,uRandomColor2,uRandomColor3,uRandomColor4);vec4 fishRender=fishTextureDeformed;vec3 colorRender=mix(fishTextureDeformed.rgb,gradientRandomColor,clampedLength);fishRender.rgb+=gradientRandomColor*0.02;vec4 render=mix(backgroundColor,fishRender,len);float opacity=max(data.z,min(1.,len))*1.+min(1.,len)*1.;gl_FragColor=vec4(vec3(depth),1.0);gl_FragColor=vec4(vec3(noise),1.0);gl_FragColor=vec4(gradientRandomColor,1.0);gl_FragColor=fishRender;gl_FragColor=render;
#ifdef DEBUG_SIMULATION
vec3 color=vec3(vel.x,vel.y,1.0);color=mix(vec3(1.0),color,len);gl_FragColor=vec4(color,1.0);
#endif
}