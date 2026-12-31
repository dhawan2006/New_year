#define GLSLIFY 1
uniform float uProgress;uniform float uRevealProgress;uniform sampler2D tFont;varying vec2 vUv;varying vec2 vLayoutUv;uniform vec3 uColor;float median(float r,float g,float b){return max(min(r,g),min(max(r,g),b));}vec2 msdf(sampler2D tex,vec2 uv){vec3 texel=texture2D(tex,uv).rgb;float sigDist=median(texel.r,texel.g,texel.b)-0.5;return vec2(clamp(sigDist/fwidth(sigDist)+0.5,0.0,1.0),sigDist);}void main(){vec2 sdf=msdf(tFont,vUv);float sharpSdf;
#ifdef IS_SMALL
float afwidth=1.4142135623730951/2.0;float threshold=0.09;sharpSdf=smoothstep(threshold-afwidth,threshold+afwidth,sdf.y)*1.5;
#else
sharpSdf=sdf.x;
#endif
float dist;if(uProgress>1.0){dist=uProgress;}else{dist=1.0-uProgress;}vec3 baseColor=vec3(1.0);vec3 triggeredColor=vec3(0.);vec3 color=mix(uColor,vec3(0.65),dist);gl_FragColor=vec4(color,sharpSdf*uRevealProgress);}