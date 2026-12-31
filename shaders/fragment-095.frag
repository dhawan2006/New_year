#define GLSLIFY 1
uniform sampler2D uMap;
#ifdef USE_ALPHA_MAP
uniform sampler2D uAlphaMap;
#endif
varying vec2 vUv;void main(){gl_FragColor=vec4(vec3(0.),1.);
#ifdef USE_ALPHA_MAP
#ifdef ALPHAMAP_CHANNEL
vec3 alphaTexel=texture2D(uAlphaMap,vUv).rgb;float alpha=alphaTexel[ALPHAMAP_CHANNEL];
#else
float alpha=texture2D(uAlphaMap,vUv).b;
#endif
gl_FragColor.a=alpha;
#else
float alpha=texture2D(uMap,vUv).a;gl_FragColor.a=alpha;
#endif
if(gl_FragColor.a<0.1)discard;}