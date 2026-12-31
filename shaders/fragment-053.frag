
					uniform float uAlpha;

					varying vec2 vUv;

					float triangle(vec2 p, float size) {
						vec2 q = abs(p);
						return max(q.x * 0.866025 + p.y * 0.5, -p.y * 0.5) - size * 0.5;
					}

					vec2 rotate2d(vec2 v, float a) {
                        float c = cos(a);
                        float s = sin(a);
                        return mat2(c, -s, s, c) * v;
                    }

					void main() {
						vec3 color = vec3(1);
						float alpha = 1.0;

						vec2 uvTriangle = vUv - 0.5;
						uvTriangle = rotate2d(uvTriangle, -1.5708);
						float sdf = triangle(uvTriangle, 0.2);
						float shape = smoothstep(0.001, 0.0, sdf);

						alpha *= shape;
						alpha *= uAlpha;

						if (alpha < 0.01) discard;

						gl_FragColor.rgb = color;
						gl_FragColor.a = alpha;
					}
				