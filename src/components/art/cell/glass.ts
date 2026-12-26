import { MOST, type Moment } from "./round";

/**
 * The cell in WebGL: clear glass in deep water, its rings of DNA inside. It
 * takes a moment of the round and draws it; LiveCell decides when, and how
 * large.
 *
 * Every ball lies with its middle in the plane of the picture, so the glass has
 * a mirrored back, and one ray in and one ray out are enough: the light bends
 * at the front, meets the rings and the specks on its way, and bends again.
 */
export type CellGlass = {
  resize: (width: number, height: number, scale: number) => void;
  /** `middle` is where the cell stands, in CSS pixels from the top left corner; `unit` is how long 1 is. */
  draw: (moment: Moment, view: { middle: { x: number; y: number }; unit: number; clock: number }) => void;
  dispose: () => void;
};

const vertex = `attribute vec2 aCorner; void main() { gl_Position = vec4(aCorner, 0., 1.); }`;

const fragment = `
precision highp float;
uniform vec2 uMiddle;                      // where the cell stands, in pixels from the lower left
uniform float uUnit;                       // pixels to a length of 1
uniform float uClock;
uniform float uStir;
uniform float uSoft;
uniform vec4 uBody[2];                     // x y r seen
uniform vec4 uFood[${MOST.food}];                     // x y r seen
uniform float uFoodSoft[${MOST.food}];
uniform vec4 uRing[${MOST.rings}];                    // x y z r
uniform vec3 uFace[${MOST.rings}];
uniform vec3 uWrit[${MOST.rings}];                    // written light seen
uniform vec4 uSpeck[${MOST.specks}];                   // x y z r
uniform float uSpeckSeen[${MOST.specks}];

// The site's own blues, as light.
const vec3 ZENITH = vec3(.239, .571, .855);
const vec3 SKY = vec3(.462, .723, .913);
const vec3 HAZE = vec3(.694, .855, .956);
const vec3 TIDE = vec3(.011, .144, .296);
const vec3 ABYSS = vec3(.0033, .041, .089);
const vec3 TRENCH = vec3(.0021, .0232, .0513);
const vec3 SUNRISE = vec3(.98, .57, .20);

// How far to the glass, and in yzw the way there.
vec4 globe(vec3 p, vec3 middle, float r) {
  vec3 way = p - middle;
  float far = max(length(way), 1e-4);
  return vec4(far - r, way / far);
}
vec4 join(vec4 a, vec4 b, float soft) {
  float h = clamp(.5 + .5 * (b.x - a.x) / soft, 0., 1.);
  vec4 one = mix(b, a, h);
  one.x -= soft * h * (1. - h);
  return one;
}
vec4 glass(vec3 p) {
  vec4 to = join(globe(p, vec3(uBody[0].xy, 0.), uBody[0].z), globe(p, vec3(uBody[1].xy, 0.), uBody[1].z), max(uSoft, 1e-3));
  for (int i = 0; i < ${MOST.food}; i++) {
    if (uFood[i].z > 0.) to = join(to, globe(p, vec3(uFood[i].xy, 0.), uFood[i].z), uFoodSoft[i]);
  }
  // Never quite round, and never quite at rest.
  float lively = .010 + .016 * uStir;
  vec3 k1 = vec3(2.3, 1.1, .7), k2 = vec3(-1.2, 2.9, 1.3), k3 = vec3(4.1, -3.2, 1.9);
  float s1 = dot(p, k1) + uClock * .9, s2 = dot(p, k2) - uClock * .7, s3 = dot(p, k3) + uClock * 1.9;
  to.x += lively * (sin(s1) + sin(s2) + .5 * sin(s3));
  to.yzw += lively * (k1 * cos(s1) + k2 * cos(s2) + .5 * k3 * cos(s3));
  return to;
}

// The water all around: light far above, dark below, and two tall pale lights that only the glass finds.
float strip(float value, float at, float wide, float soft) { return smoothstep(wide + soft, wide - soft, abs(value - at)); }
vec3 water(vec3 to) {
  vec3 light = mix(TRENCH, ABYSS, smoothstep(-.7, .25, to.y));
  light = mix(light, TIDE * 1.25, smoothstep(.1, .95, to.y));
  float ahead = acos(clamp(-to.z * .96 + to.y * .28, -1., 1.));
  light += ZENITH * .19 * exp(-ahead * ahead * 2.6);
  float around = atan(to.x, -to.z);
  light += SKY * 1.5 * strip(around, 1.62, .13, .10) * smoothstep(-.75, -.1, to.y) * smoothstep(.98, .5, to.y);
  light += ZENITH * 1.3 * strip(around, -1.66, .11, .10) * smoothstep(-.85, -.2, to.y) * smoothstep(.98, .4, to.y);
  light += SKY * .8 * smoothstep(.84, .98, to.y);
  return light;
}
// Two windows behind the viewer, as in the rest of the site's glass.
float windows(vec3 to) {
  float around = degrees(atan(to.x, to.z)), up = degrees(asin(clamp(to.y, -1., 1.)));
  float right = smoothstep(46., 51., around) * smoothstep(74., 69., around) * smoothstep(66., 60., up) * pow(clamp((up - 4.) / 58., 0., 1.), 1.5);
  float left = smoothstep(-72., -69., around) * smoothstep(-61., -64., around) * smoothstep(44., 38., up) * smoothstep(-34., 30., up);
  return right * .9 + left * .26;
}

void main() {
  float px = 1. / uUnit;
  vec2 at = (gl_FragCoord.xy - uMiddle) * px;

  // Whose glass this is, how far away the nearest is, and the light around all of it.
  float one = length(at - uBody[0].xy) - uBody[0].z, two = length(at - uBody[1].xy) - uBody[1].z;
  float near = min(one, two), r = one < two ? uBody[0].z : uBody[1].z;
  float seen = mix(uBody[1].w, 1., smoothstep(.25, -.25, one - two));
  // The second gives light of its own only as it moves away, or a round would begin twice as bright as it ends.
  float apart = smoothstep(0., 1., distance(uBody[0].xy, uBody[1].xy));
  float glow = (exp(-max(one, 0.) * 6.5) + uBody[1].w * apart * exp(-max(two, 0.) * 6.5)) * .8;
  for (int i = 0; i < ${MOST.food}; i++) {
    if (uFood[i].z <= 0.) continue;
    float far = length(at - uFood[i].xy) - uFood[i].z;
    glow += .4 * uFood[i].w * exp(-max(far, 0.) * 7.);
    if (far < near) { near = far; r = uFood[i].z; seen = uFood[i].w; }
  }
  vec3 halo = pow(ZENITH * .075 * glow, vec3(1. / 2.2)) * .55;
  if (near > .45) { gl_FragColor = vec4(halo, 0.); return; }

  vec4 to = glass(vec3(at, 0.));
  float edge = to.x / max(length(to.yz), .4);
  float cover = clamp(.5 - edge / px, 0., 1.);
  if (cover <= 0.) { gl_FragColor = vec4(halo, 0.); return; }

  // The front of the glass over this point.
  float inside = max(-edge, 0.);
  float z = sqrt(max(inside * (2. * r - inside), 0.));
  for (int i = 0; i < 4; i++) { to = glass(vec3(at, z)); z = max(z - to.x / max(to.w, .25), 0.); }
  vec3 front = vec3(at, z);
  to = glass(front);
  vec3 n = normalize(vec3(to.yz, max(to.w, .02)));
  vec3 eye = vec3(0., 0., -1.);
  vec3 ray = refract(eye, n, 1. / 1.36);

  // Through it, to the back.
  float deep = max(2. * z * .92, .02);
  for (int i = 0; i < 5; i++) { to = glass(front + ray * deep); deep = max(deep - to.x / max(dot(to.yzw, ray), .22), .01); }
  vec3 back = normalize(glass(front + ray * deep).yzw);
  vec3 out_ = refract(ray, -back, 1.36);
  if (dot(out_, out_) < .5) out_ = reflect(ray, -back);
  vec3 light = water(out_) * exp(-deep * vec3(.42, .16, .07)) + ABYSS * .9 + TIDE * .16 * deep;

  // What is adrift in it.
  for (int i = 0; i < ${MOST.specks}; i++) {
    if (uSpeckSeen[i] <= 0.) continue;
    vec3 way = uSpeck[i].xyz - front;
    float along = dot(way, ray);
    if (along < 0. || along > deep) continue;
    vec3 off = way - ray * along;
    float size = uSpeck[i].w;
    vec3 tone = mix(ZENITH * .5, HAZE, smoothstep(-.4, .9, -off.y / size));
    light = mix(light, tone, smoothstep(size + px, size - px, length(off)) * .6 * uSpeckSeen[i]);
  }

  // The rings of DNA: where the ray crosses the plane of each, it is near the thread or it is not.
  for (int i = 0; i < ${MOST.rings}; i++) {
    vec3 writ = uWrit[i];
    if (writ.z <= 0.) continue;
    vec3 face = uFace[i];
    float lean = dot(ray, face);
    float along = dot(uRing[i].xyz - front, face) / lean;
    if (along < 0. || along > deep) continue;
    vec3 way = front + ray * along - uRing[i].xyz;
    float far = length(way), off = far - uRing[i].w;
    if (abs(off) > .17) continue;
    vec3 forth = cross(face, way / max(far, 1e-4));
    // Seen from the side a ring is narrower, and so is the space beside its thread.
    float flat_ = abs(lean) / max(length(cross(ray, forth)), .2);
    vec3 zero = normalize(cross(face, vec3(0., 1., .3)));
    float angle = atan(dot(way, cross(face, zero)), dot(way, zero));
    float place = angle / 6.28318 + .5;

    bool whole = writ.x >= 1.;
    float there = whole ? 1. : smoothstep(writ.x + .004, writ.x - .004, place);
    float lit = whole ? 1. : smoothstep(writ.x + .07, writ.x - .05, place) * smoothstep(-.02, .08, place);
    float pen = whole ? 0. : exp(-pow((place - writ.x) * 9., 2.));
    float warm = clamp(writ.y * (.55 + .45 * exp(-abs(place - writ.x) * 5.)) + pen, 0., 1.);
    float shade = mix(1., .62, clamp(along / max(deep, .01), 0., 1.));

    light += mix(ZENITH * .15, SUNRISE * (.34 + .5 * pen), warm) * exp(-pow(off * flat_ / .045, 2.)) * lit * writ.z * shade;
    // Two strands wound around each other, a whole number of times.
    float turn = angle * floor(uRing[i].w * 62.) * .5;
    float wide = max(.0070, px * .62);
    vec2 strand = smoothstep(vec2(wide + px * .8), vec2(wide - px * .8), abs(vec2(off - .0165 * sin(turn), off + .0165 * sin(turn))) * flat_) * there * writ.z;
    float over = cos(turn);
    vec3 above = mix(HAZE * 1.02 + .06, SUNRISE * 1.1 + .10, warm) * shade;
    vec3 below = mix(SKY * .62, SUNRISE * .62, warm) * shade;
    light = mix(light, mix(below, above, .5 + .5 * over), strand.x);
    light = mix(light, mix(above, below, .5 + .5 * over), strand.y * (over < 0. ? 1. : 1. - strand.x));
  }

  // What the outside gives back, and the two fine lines of its wall.
  float shine = .035 + .965 * pow(1. - clamp(n.z, 0., 1.), 5.);
  vec3 mirrored = reflect(eye, n);
  light = mix(light, water(mirrored) * 1.15, min(shine, .85)) + mix(HAZE, vec3(1.), .4) * windows(mirrored);
  light += SKY * .32 * exp(-pow((edge + .058 * smoothstep(.1, .8, r)) / max(.0065, px * .8), 2.));
  light += HAZE * .5 * exp(-pow((edge + .010) / max(.010, px), 2.));
  light += ZENITH * .20 * exp(-inside / .13);

  cover *= seen;
  gl_FragColor = vec4(pow(clamp(light, 0., 1.), vec3(1. / 2.2)) * cover + halo * (1. - cover), cover);
}`;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Starts the glass on this canvas, or gives null where the browser cannot draw it. The page does not wait for it. */
export async function createGlass(canvas: HTMLCanvasElement): Promise<CellGlass | null> {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
    // Drawn by the processor it would only stutter: the still pictures are better.
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader || !program) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.bindAttribLocation(program, 0, "aCorner");
  gl.linkProgram(program);
  // Asking whether it is good would hold up the page until it is built, so first ask whether it is built.
  const building = gl.getExtension("KHR_parallel_shader_compile");
  while (building && !gl.getProgramParameter(program, building.COMPLETION_STATUS_KHR)) await pause(24);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);

  // One triangle, larger than the canvas.
  const corners = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const places = new Map<string, WebGLUniformLocation | null>();
  const place = (name: string) => {
    if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
    return places.get(name) ?? null;
  };
  /** One row of numbers for each thing; what is not there is all zeros. */
  const fill = (name: string, rows: ReadonlyArray<ReadonlyArray<number>>, most: number, size: 1 | 3 | 4) => {
    const values = new Float32Array(most * size);
    rows.slice(0, most).forEach((row, index) => values.set(row, index * size));
    gl[`uniform${size}fv`](place(name), values);
  };

  let height = 1;
  let scale = 1;

  return {
    resize(nextWidth, nextHeight, nextScale) {
      height = nextHeight;
      canvas.width = Math.max(1, Math.round(nextWidth * nextScale));
      canvas.height = Math.max(1, Math.round(nextHeight * nextScale));
      scale = canvas.height / nextHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    },

    draw({ bodies, soft, food, rings, specks, stir }, { middle, unit, clock }) {
      gl.uniform2f(place("uMiddle"), middle.x * scale, (height - middle.y) * scale);
      gl.uniform1f(place("uUnit"), unit * scale);
      gl.uniform1f(place("uClock"), clock);
      gl.uniform1f(place("uStir"), stir);
      gl.uniform1f(place("uSoft"), soft);
      fill("uBody", bodies.map(({ x, y, r, seen }) => [x, y, r, seen]), 2, 4);
      fill("uFood", food.map(({ x, y, r, seen }) => [x, y, r, seen]), MOST.food, 4);
      fill("uFoodSoft", food.map((ball) => [ball.soft]), MOST.food, 1);
      fill("uRing", rings.map(({ x, y, z, r }) => [x, y, z, r]), MOST.rings, 4);
      fill("uFace", rings.map(({ face }) => face), MOST.rings, 3);
      fill("uWrit", rings.map(({ written, light, seen }) => [written, light, seen]), MOST.rings, 3);
      fill("uSpeck", specks.map(({ x, y, z, r }) => [x, y, z, r]), MOST.specks, 4);
      fill("uSpeckSeen", specks.map(({ seen }) => [seen]), MOST.specks, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },

    dispose() {
      gl.deleteBuffer(corners);
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
