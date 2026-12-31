

        uniform sampler2D tDiffuse;
        uniform vec3 defaultColor;
        uniform float defaultOpacity;
		uniform vec3 colorFilter;
        uniform float colorThreshold;
        uniform float smoothWidth;

        varying vec2 vUv;

        void main() {

            vec4 texel = texture2D( tDiffuse, vUv );

            float v = dot( normalize( texel.xyz ), normalize( colorFilter ) );

            vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

            float alpha = smoothstep( colorThreshold, colorThreshold + smoothWidth, v );

            gl_FragColor = mix( outputColor, texel, alpha );
        }