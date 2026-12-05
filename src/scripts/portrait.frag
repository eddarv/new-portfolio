varying vec2 uvScreen;
uniform sampler2D source, relief, face;
uniform vec2 size, crop, offset, lens;
uniform float amount, drift, speed, eye, travel;

vec2 coord(vec2 p) { return clamp(p * crop + offset, 0., 1.); }
float heightAt(vec2 p) { return texture2D(relief,p).r; }

void main() {
  vec2 uv = uvScreen;
  vec2 t = coord(uv);
  vec2 pos = (uv - lens) * size;
  float radius = clamp(size.y * .215, 54., 195.);
  vec2 dir = pos/radius;
  float z = heightAt(t);
  float mask = texture2D(face,t).r;
  vec2 gradient = vec2(heightAt(t+vec2(.004,0.))-heightAt(t-vec2(.004,0.)),
                       heightAt(t+vec2(0.,.007))-heightAt(t-vec2(0.,.007)));
  vec3 normal = normalize(vec3(-gradient*9.,1.));
  vec3 light = normalize(vec3(-dir, .68));
  float spec = pow(max(dot(normal, normalize(light+vec3(0.,0.,1.))),0.), 32.);
  vec3 gold = vec3(1.,.91,.74);
  vec3 mint = vec3(.72,1.,.93);
  vec3 metal = mix(gold, mint, smoothstep(-.54,.56,normal.x + dir.x*.37));
  float protect = mix(.19,1.,smoothstep(.012,.048,abs(1.-t.y-eye)));

  // Glass flutes curve around the relief. The rim stretches behind the pointer.
  float dist = length((dir + vec2(drift*.21,0.))*vec2(1.-speed*.26,1.1)) - .15*z;
  float body = 1.-smoothstep(.55,1.,dist);
  float force = amount * protect * body;
  float phase = 90.*dir.x + z*8.;
  vec2 delta = vec2(.044 + .071*drift + .032*sin(phase),-.008);
  vec3 c = texture2D(source,coord(uv + delta*radius*force/size)).rgb;
  c += force*(.033*cos(phase)+.075*metal*spec);
  float rim = exp(-82.*abs(dist-.93))*clamp(-dir.x+dir.y,0.,1.);
  c += metal * amount * rim * .14;
  if (speed>.005) {
    vec2 echo = uv+vec2(drift*radius*.24/size.x,0.);
    vec2 blur = vec2(3./size.x,0.);
    vec3 ghost = .5*(texture2D(source,coord(echo+blur)).rgb+texture2D(source,coord(echo-blur)).rgb);
    float tail = 1.-smoothstep(.5,1.5,length((dir+vec2(drift*.7,0.))*vec2(.68,1.36)));
    c = mix(c,ghost,.29*tail*(1.-body)*speed*amount*protect);
  }

  // A horizontal scan follows the scroll in either direction.
  float ordinate = t.y + z*.115;
  float band = abs(ordinate - travel*2.24);
  float scan = smoothstep(.0,.13,travel) * (1.-smoothstep(.04,.27,band));
  float reveal = max(scan * protect, force) * mask;
  float line = ordinate*86.;
  float width = clamp(fwidth(line),.035,.5);
  float wave = abs(fract(line+.5)-.5);
  float trace = 1.-smoothstep(.02,.02+width,wave);
  float pins = 1.-smoothstep(.07,.14,length(vec2(fract(t.x*75.)-.5,wave)));
  vec3 foil = mix(gold,mint,smoothstep(-.42,.45,normal.x+.48*sin(12.*t.y)));
  c = mix(c,c*.79+foil*(.028+trace*.165+pins*.115+spec*.12),reveal);
  c += scan*exp(-210.*band)*foil*.24;
  gl_FragColor = vec4(c,1.);
}
