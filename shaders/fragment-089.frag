#define GLSLIFY 1
varying vec2 vUv;uniform sampler2D uTexture;void main(){vec2 uv=vUv;gl_FragColor=texture2D(uTexture,uv);if(gl_FragColor.a<0.9)discard;}