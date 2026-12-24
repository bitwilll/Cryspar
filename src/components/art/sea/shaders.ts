/**
 * The water itself, as two fragment shaders: `dawn` for the pale page and
 * `deep` for the dark sections. Each is drawn on one rectangle that covers the
 * canvas; water.ts feeds them.
 *
 * Both measure in CSS pixels from the top left corner of the sheet. Colors are
 * mixed in "gamma 2" light: a palette color is squared on the way in and the
 * result is square-rooted on the way out. That is close enough to true light
 * to mix well, and far cheaper than the exact curve.
 */

/** The most lights, rings and standing pictures one sheet can carry. */
export const MOST = { lights: 16, rings: 10, standing: 4 } as const;

/** The lens, in CSS pixels, and the height of the eye above the water, in meters. */
const FOCAL = 1150;
const EYE = 1.5;
/** Across, the view is a little narrower than the lens gives, which draws the ripples out and calms them. */
const SQUEEZE = 0.8;
/** A sheet wider than this shows no more to the sides: from there the crests would run at the eye like a fan. */
const WIDEST = 1700;
/** How far down the bright surface reaches in the deep sheet, in CSS pixels. */
const DEEP_TOP = 170;

/** Four waves, side by side, because a graphics card works in fours. */
export type Batch = { kx: number[]; kz: number[]; ax: number[]; az: number[] };

const four = (values: number[]) => `vec4(${values.map((value) => value.toFixed(5)).join(",")})`;

/** A palette color, as light. */
function ink(hex: string) {
  const light = [1, 3, 5].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2);
  return `vec3(${light.map((part) => part.toFixed(4)).join(",")})`;
}

const waves = (batches: Batch[], from: number) =>
  batches
    .map(
      ({ kx, kz, ax, az }, index) =>
        `waves(${four(kx)}, ${four(kz)}, ${four(ax)}, ${four(az)}, uPhase[${from + index}]);`,
    )
    .join("\n  ");

export const vertex = `
attribute vec2 aCorner;
void main() { gl_Position = vec4(aCorner, 0.0, 1.0); }
`;

/** What both sheets share: their inputs, the grain and the waves. */
const head = (count: number) => `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define FOCAL ${FOCAL.toFixed(1)}
#define EYE ${EYE.toFixed(2)}
uniform vec2 uSize;
uniform float uScale;                    /* canvas pixels to a CSS pixel */
uniform float uClock;
uniform vec4 uPhase[${count}];
uniform vec4 uSun;                       /* centre across, centre above the horizon, radius, warmth */
uniform vec4 uLight[${MOST.lights}];     /* across, down, radius, how far it has come up */
uniform vec4 uRing[${MOST.rings}];       /* centre, radius, strength */
uniform float uRingSize[${MOST.rings}];  /* from one crest of the ring to the next */

float d, near, blur;                     /* below the horizon; meters to a pixel there; the size of a pixel */
vec2 view, place, slope, rough;

/* A still grain, one step of an 8-bit color, so that a long gradient never shows bands. */
float grain() {
  vec2 at = gl_FragCoord.xy;
  return fract(52.9829189 * fract(dot(at, vec2(0.06711056, 0.00583715))))
    + fract(52.9829189 * fract(dot(at + 47.0, vec2(0.00583715, 0.06711056)))) - 1.0;
}

/* The place on the water that lies \`below\` the horizon, on this column of the sheet. */
void look(float across, float below) {
  d = below;
  view = vec2((across - 0.5 * uSize.x) * ${SQUEEZE.toFixed(2)} * min(1.0, ${WIDEST.toFixed(1)} / uSize.x), d);
  near = EYE / d;
  place = vec2(view.x * near, FOCAL * near);
  blur = 0.5 * pow(max(0.5, 0.7 / uScale), 2.0);
}

/*
 * Four waves. Those too small for the pixel are not drawn; they are added up
 * as roughness. Crests that run straight at the eye would draw a fan of lines,
 * so they go first.
 */
void waves(vec4 kx, vec4 kz, vec4 ax, vec4 az, vec4 phase) {
  vec4 across = kx * near;
  vec4 down = (kx * view.x + kz * FOCAL) * near / d;
  vec4 keep = exp(-(across * across * 10.0 + down * down) * blur);
  vec4 crest = cos(kx * place.x + kz * place.y + phase) * keep;
  slope += vec2(dot(ax, crest), dot(az, crest));
  vec4 lost = (1.0 - keep * keep) * 0.5;
  rough += vec2(dot(ax * ax, lost), dot(az * az, lost));
}
`;

/**
 * The pale sheet. Every pixel is a place on level water, seen from EYE meters
 * above it. The ripples there tilt the surface, and the tilt decides which
 * part of the sky, the sun and a standing figure is mirrored, and how much of
 * the water's own blue shows through. Ripples too small to draw blur the
 * mirror instead, so the far water is a quiet, even blue and never crawls.
 */
export function dawn(swell: Batch[], ripples: Batch[]) {
  return `${head(swell.length + ripples.length)}
uniform vec4 uStand[${MOST.standing}];   /* centre across, width, height, how far it has come up */
uniform vec4 uCell[${MOST.standing}];    /* its picture in the atlas: left, top, width, height */
uniform sampler2D uAtlas;

/* The page's sky, by height above the horizon. */
vec3 sky(float y) {
  vec3 color = mix(vec3(1.0), ${ink("#e6f3fc")}, smoothstep(0.0, 110.0, y));
  color = mix(color, ${ink("#b5ddf5")}, smoothstep(60.0, 380.0, y));
  return mix(color, ${ink("#86c7ee")}, smoothstep(320.0, 760.0, y));
}

vec4 picture(vec4 stand, vec4 cell, vec2 at) {
  vec2 uv = vec2((at.x - stand.x) / stand.y + 0.5, 1.0 - at.y / stand.z);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0.0);
  return texture2D(uAtlas, cell.xy + uv * cell.zw);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x / uScale, uSize.y - gl_FragCoord.y / uScale);
  look(p.x, max(p.y, 0.4));

  /* The long, slow movement of the whole sheet. */
  slope = vec2(0.0);
  rough = vec2(0.0);
  ${waves(swell, 0)}
  vec2 swell = slope;
  vec2 swellRough = rough;

  /* Ripples, lying in patches: breath on some of the water, glass on the rest. */
  float far = log2(d + 6.0);
  float patches = sin(p.x / 283.0 + 1.9 * sin(far * 2.3 + uClock * 0.021) + uClock * 0.017)
    * sin(far * 5.1 + 0.9 * sin(p.x / 471.0 - uClock * 0.013) + uClock * 0.05);
  patches += 0.6 * sin(p.x / 131.0 - far * 3.7 + uClock * 0.031) * sin(far * 9.7 + 1.3 * sin(p.x / 227.0));
  float breath = clamp(0.84 + 0.42 * patches, 0.42, 1.35);
  slope = vec2(0.0);
  rough = vec2(0.0);
  ${waves(ripples, swell.length)}
  /* What a mirrored figure feels of it: less of the ripples, and less the farther off they lie. */
  vec2 lean = (swell + slope * breath * vec2(0.3, 0.4)) * (1.0 - exp(-d / 130.0));
  slope = swell + slope * breath;
  rough = swellRough + rough * breath * breath + 0.0002;

  /* Rings, from a finger or from an answer that was kept: circles, pressed flat by the view. */
  for (int i = 0; i < ${MOST.rings}; i++) {
    vec4 ring = uRing[i];
    if (ring.w > 0.0005) {
      vec2 away = vec2(p.x - ring.x, (ring.y - p.y) / clamp(ring.y * 0.0019, 0.10, 0.34));
      float reach = length(away) + 0.01;
      float u = (reach - ring.z) / uRingSize[i];
      vec2 crest = away / reach * ring.w * cos(6.2832 * u) * exp(-u * u * 1.6);
      slope += crest;
      lean += crest * 0.6;
    }
  }

  /* What this place mirrors: a point in the sky, as far above the horizon as the tilt sends it. */
  float graze = d / FOCAL;
  float tilt = slope.y + rough.y / sqrt(graze * graze + 0.64 * rough.y);
  float mirror = 0.02 + 0.98 * pow(1.0 - clamp(graze + tilt, 0.0, 0.9), 5.0);
  float up = d + 2.0 * FOCAL * tilt;
  up = sqrt(up * up + 64.0);
  vec2 toSun = vec2(p.x - 2.0 * (d + FOCAL * tilt) * slope.x - uSun.x, up - uSun.y);
  vec2 spread = vec2(2.0 * (d + FOCAL * sqrt(rough.y)) * sqrt(rough.x), 1.5 * FOCAL * sqrt(rough.y));
  vec3 gold = mix(${ink("#ffe8b8")}, ${ink("#ffd08f")}, uSun.w);

  /* The sky, over the water's own blue where the surface leans toward us, and the light around the sun. */
  vec3 color = mix(${ink("#58aee4")}, sky(up), mirror);
  float halo = length(toSun * vec2(0.42, 1.0)) / uSun.z;
  /* Light is added here, not mixed: warm mixed into blue would turn grey. */
  color += (1.0 - color) * mix(vec3(1.0), gold, 0.4) * (0.55 + 0.25 * uSun.w) * exp(-halo * 0.62);

  /* A figure standing on the horizon, turned over in the water, broken softly by it and softer toward us. */
  vec2 still = vec2(p.x - 1.4 * (d + 60.0 * lean.y) * lean.x, d + 0.6 * FOCAL * lean.y);
  vec2 soft = vec2(0.35 + d * 0.0105, 0.6 + d * 0.022);
  vec2 turned = vec2(-soft.x, soft.y) * vec2(1.0, 0.45);
  soft *= vec2(0.45, 1.0);
  for (int i = 0; i < ${MOST.standing}; i++) {
    vec4 stand = uStand[i];
    if (stand.w > 0.0) {
      vec4 cell = uCell[i];
      vec4 seen = 0.28 * picture(stand, cell, still)
        + 0.18 * (picture(stand, cell, still + soft) + picture(stand, cell, still - soft)
        + picture(stand, cell, still + turned) + picture(stand, cell, still - turned));
      float strength = stand.w * mix(0.95, 0.5, smoothstep(0.0, 0.9 * uSize.y, d));
      color = color * (1.0 - seen.a * strength) + seen.rgb * seen.rgb / max(seen.a, 0.02) * strength;
    }
  }

  /*
   * The sun's path. Every ripple that leans the right way shows a piece of the
   * disc, drawn as a lens: full in the middle and running out to a point on
   * either side. Far off the pieces lie so close that they make one column, as
   * wide as the sun; toward the viewer the path opens and the pieces part,
   * each with its own reach and a little off the middle. A faint glow lies
   * under them, from ripples too small to see.
   */
  float nearer = smoothstep(0.0, 230.0, d);
  float streak = sin(far * 31.0 + 1.9 * sin(p.x / 190.0 + uClock * 0.13) - uClock * 0.6);
  float drift = sin(far * 17.0 - 1.1 * sin(p.x / 240.0 - uClock * 0.07) + uClock * 0.23);
  float open = uSun.z * mix(1.08, 2.7, nearer);
  float beside = (toSun.x - 0.3 * drift * nearer * open) / (open * (1.0 + 0.28 * streak * nearer) + spread.x);
  float tall = uSun.z + spread.y;
  float lens = sqrt(toSun.y * toSun.y / (tall * tall) + 0.01) * mix(0.55, 1.0, smoothstep(0.0, 90.0, d));
  float risen = smoothstep(-1.0, 1.0, uSun.y / uSun.z);
  float share = risen * uSun.z / tall;
  float path = 1.0 - exp(-4.2 * share * smoothstep(-0.45, 0.85, 1.0 - beside * beside - lens));
  color += (1.0 - color) * mix(vec3(1.0), gold, 0.7) * 0.3 * risen * exp(-1.6 * beside * beside);
  /* Blue and gold make grey half way between them, so there the light is lifted toward white. */
  color = mix(color, mix(${ink("#fff6e6")}, ${ink("#ffdfab")}, 0.25 + 0.6 * uSun.w), path)
    + path * (1.0 - path) * vec3(0.60, 0.40, 0.28);

  /* Small lights lying on the water, each with its own short, broken column. */
  for (int i = 0; i < ${MOST.lights}; i++) {
    vec4 one = uLight[i];
    if (one.w > 0.0) {
      vec2 from = (p - one.xy) / one.z;
      vec2 under = vec2(from.x - 1.8 * d * slope.x / one.z, from.y + 0.5 * FOCAL * slope.y / one.z);
      float column = exp(-under.x * under.x * 0.45 - max(under.y, 0.0) * 0.11) * smoothstep(-0.6, 1.2, from.y);
      float air = length(from);
      float glow = 0.85 * exp(-air * 0.42) + 0.75 * column;
      color = mix(color, mix(${ink("#fff3d6")}, ${ink("#ffd08f")}, 0.55), one.w * min(glow, 0.95));
      color = mix(color, vec3(1.0, 0.99, 0.96), one.w * (1.0 - smoothstep(0.75, 1.3, air)));
    }
  }

  float alpha = 1.0 - smoothstep(0.45, 1.0, p.y / uSize.y);
  color = sqrt(clamp(color, 0.0, 1.0)) + grain() / 255.0;
  gl_FragColor = vec4(color * alpha, alpha);
}
`;
}

/**
 * The deep sheet: the same water from below. Along its top edge lies the
 * underside of the surface, rippled and lit from above, going away from us and
 * closing into blue; from it soft shafts of light come down and lose
 * themselves. It draws light only, on nothing, so the section's own dark blue
 * is the water. The bright part stays in the first DEEP_TOP pixels, above
 * where a section's words begin; below it the light is faint enough to read on.
 */
export function deep(swell: Batch[], ripples: Batch[]) {
  return `${head(swell.length + ripples.length)}
/* Light and dark side by side, never twice the same. */
float strands(float at, float time) {
  return 0.5 + 0.5 * sin(at + 1.4 * sin(at * 0.53 + time) + 0.8 * sin(at * 1.71 - time * 1.3));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x / uScale, uSize.y - gl_FragCoord.y / uScale);
  float level = min(uSize.y * 0.5, ${DEEP_TOP.toFixed(1)});
  float strength = mix(0.55, 1.0, smoothstep(-1.1, 1.4, uSun.y / uSun.z));

  /* The underside of the surface, from overhead at the top edge to far away at eye level. */
  look(p.x, max(level - p.y, 1.0));
  slope = vec2(0.0);
  rough = vec2(0.0);
  ${waves(swell, 0)}
  ${waves(ripples, swell.length)}
  float beside = (p.x - uSun.x) / (0.24 * uSize.x + 130.0);
  float around = exp(-beside * beside);
  float open = smoothstep(0.0, level, level - p.y);
  float lit = smoothstep(0.1, 1.3, 0.5 + 8.0 * slope.y + 4.0 * slope.x * beside);
  float ceiling = lit * lit * open * around;

  /* The bright round of sky overhead, softened by the water between. */
  float window = around * exp(-p.y / (0.4 * level + 24.0));

  /* Shafts, fanning out from where the sun stands above. */
  float fan = (p.x - uSun.x) / (p.y + 0.7 * uSize.y + 180.0) * 7.0;
  float slow = uClock * 0.07;
  float broad = strands(fan * 2.3, slow);
  float shafts = broad * (0.55 * strands(fan * 4.1 + 2.0, -slow * 0.8) + 0.45 * strands(fan * 9.7 + 1.0, slow * 1.5));
  shafts = smoothstep(0.04, 0.95, shafts) * exp(-fan * fan * 0.2) * exp(-p.y / (0.5 * uSize.y))
    * smoothstep(0.0, 0.9, p.y / level + 0.25);

  float light = strength * (0.36 * ceiling + 0.24 * window + 0.21 * shafts);
  vec3 color = mix(${ink("#b5ddf5")}, vec3(1.0), clamp(ceiling, 0.0, 0.8));

  /* A ring is one thin crest of light with a fainter one behind it. */
  for (int i = 0; i < ${MOST.rings}; i++) {
    vec4 ring = uRing[i];
    if (ring.w > 0.0005) {
      float u = (length((p - ring.xy) * vec2(1.0, 3.0)) - ring.z) / uRingSize[i];
      light += ring.w * (4.2 * exp(-u * u * 90.0) + 1.5 * exp(-(u + 0.42) * (u + 0.42) * 70.0));
    }
  }

  float alpha = clamp(light, 0.0, 1.0);
  for (int i = 0; i < ${MOST.lights}; i++) {
    vec4 one = uLight[i];
    if (one.w > 0.0) {
      float air = length(p - one.xy) / one.z;
      float heart = 1.0 - smoothstep(0.75, 1.3, air);
      float glow = one.w * min(0.6 * exp(-air * 0.5) + 0.26 * exp(-air * 0.13) + heart, 1.0);
      color = mix(color, mix(${ink("#ffd08f")}, vec3(1.0, 0.98, 0.93), 1.0 - smoothstep(0.7, 2.2, air)), glow / max(alpha, glow));
      alpha = max(alpha, glow);
    }
  }

  alpha *= 1.0 - smoothstep(0.6, 1.0, p.y / uSize.y);
  alpha = clamp(alpha + grain() / 255.0, 0.0, 1.0);
  gl_FragColor = vec4(sqrt(color) * alpha, alpha);
}
`;
}
