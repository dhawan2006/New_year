#define GLSLIFY 1
uniform float uAlpha;varying vec2 vUv;void main(){vec3 color=vec3(0);float alpha=1.0;alpha*=uAlpha;gl_FragColor.rgb=color;gl_FragColor.a=alpha;}