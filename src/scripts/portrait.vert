varying vec2 uvScreen;
uniform vec2 crop, offset, lens;
uniform sampler2D relief;
uniform float amount, travel;

void main() {
  uvScreen = uv;
  float z = texture2D(relief, uv*crop + offset).r;
  // Project a shallow mesh. The frame perimeter and facial center stay anchored.
  float inset = smoothstep(0., .18, min(min(uv.x, 1.-uv.x), min(uv.y, 1.-uv.y)));
  vec2 parallax = (lens-vec2(.57,.56)) * vec2(.044,.035) * amount;
  vec2 xy = position.xy + (parallax * (1.-z) + vec2(0., travel*.09*z)) * inset;
  gl_Position = vec4(xy, -z*.1, 1. - z*.035*travel*inset);
}
