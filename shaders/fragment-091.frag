#define GLSLIFY 1
varying vec2 vUv;varying float vProgress;varying float vAlpha;void main(){vec2 uv=vUv;float alpha=clamp(0.5-length(gl_PointCoord-0.5),0.,1.);alpha=1.-pow(1.-alpha,3.);vec3 color=COLOR;color*=alpha;
#ifdef DEBUG_VISIBILITY
color=mix(vec3(1.,0.,0.),vec3(0.,1.,0.),vAlpha);
#else
color*=vAlpha;
#endif
gl_FragColor=vec4(color,1.);}