export default /* glsl */ `
#define GLSLIFY 1
uniform vec4 uMeshSize;
float remap(float value, float start1, float stop1, float start2, float stop2) {
  return start2 + (stop2 - start2) * ((value - start1) / (stop1 - start1));
}
void main() {
  vec2 pos = position.xy;
  pos.x = remap(pos.x, -1.0, 1.0, uMeshSize.x, uMeshSize.z);
  pos.y = remap(pos.y, -1.0, 1.0, uMeshSize.y, uMeshSize.w);
  gl_Position = vec4(pos, 1.0, 1.0);
}
`;
