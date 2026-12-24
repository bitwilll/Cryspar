import { MOST, dawn, deep, vertex, type Batch } from "./shaders";

/**
 * One sheet of water in WebGL: the program, its waves and its pictures. It
 * knows nothing of the page. LiveSea decides when to draw, how large, and what
 * is on the water. Lengths are CSS pixels, measured from the top left corner
 * of the sheet; the top edge is the horizon.
 */

export type SeaTone = "dawn" | "deep";

export type SeaFrame = {
  /** Seconds of moving water so far. */
  clock: number;
  /** The sun's centre, across and above the horizon, and its radius. */
  sun: { x: number; y: number; r: number; warmth: number };
  /** Lights lying on the water; `glow` is how far each has come up, 0 to 1. */
  lights: ReadonlyArray<{ x: number; y: number; r: number; glow: number }>;
  /** Rings widening from a point: strength is how steep their crests are. */
  rings: ReadonlyArray<{ x: number; y: number; radius: number; size: number; strength: number }>;
  /** What stands on the horizon, in the order given to `stand`. */
  standing: ReadonlyArray<{ x: number; width: number; height: number; shown: number }>;
};

export type Water = {
  resize: (width: number, height: number, scale: number) => void;
  /** The pictures to mirror, one for each thing standing; null for one that is not ready. */
  stand: (pictures: ReadonlyArray<HTMLImageElement | null>) => void;
  draw: (frame: SeaFrame) => void;
  dispose: () => void;
};

/* ───────────── The waves ───────────── */

type Wave = { kx: number; kz: number; ax: number; az: number; turn: number; start: number };

/** A small seeded generator: it is the same water on every visit. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A family of waves between two lengths, in meters. Each runs at the speed
 * real water gives a wave of its length, slowed by `pace`, so no two keep step
 * and the pattern never repeats. All of them come more or less toward the
 * viewer: `spread` is how far, in radians, they stray to either side.
 */
function family({
  count,
  lengths: [longest, shortest],
  steep: [steepLong, steepShort],
  pace: [paceLong, paceShort],
  spread,
  seed,
}: {
  count: number;
  lengths: [number, number];
  steep: [number, number];
  pace: [number, number];
  spread: number;
  seed: number;
}): Wave[] {
  const random = seeded(seed);
  return Array.from({ length: count }, (_, index) => {
    const t = (index + random()) / count;
    const k = (2 * Math.PI) / (longest * (shortest / longest) ** t);
    // Three draws added up lean toward the middle, and never stray past `spread`.
    const angle = 0.14 + spread * ((2 * (random() + random() + random())) / 3 - 1);
    const steep = steepLong + (steepShort - steepLong) * t;
    const pace = paceLong + (paceShort - paceLong) * t;
    return {
      kx: k * Math.sin(angle),
      kz: k * Math.cos(angle),
      ax: steep * Math.sin(angle),
      az: steep * Math.cos(angle),
      turn: Math.sqrt(9.81 * k + 0.000074 * k ** 3) * pace,
      start: random() * 2 * Math.PI,
    };
  });
}

const SWELL = family({ count: 8, lengths: [15, 2.6], steep: [0.0075, 0.0085], pace: [0.6, 0.52], spread: 0.8, seed: 7 });
const RIPPLES = family({ count: 24, lengths: [2.4, 0.1], steep: [0.013, 0.0095], pace: [0.5, 0.26], spread: 1.15, seed: 196 });
const WAVES = [...SWELL, ...RIPPLES];

function inFours(waves: Wave[]): Batch[] {
  const batches: Batch[] = [];
  for (let at = 0; at < waves.length; at += 4) {
    const group = waves.slice(at, at + 4);
    batches.push({
      kx: group.map((wave) => wave.kx),
      kz: group.map((wave) => wave.kz),
      ax: group.map((wave) => wave.ax),
      az: group.map((wave) => wave.az),
    });
  }
  return batches;
}

/* ───────────── The sheet ───────────── */

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Starts a sheet on this canvas, or gives null where the browser cannot draw
 * one. The browser may take a while over the program; the page does not wait
 * for it.
 */
export async function createWater(canvas: HTMLCanvasElement, tone: SeaTone): Promise<Water | null> {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
    // Water drawn by the processor would only stutter: the still picture under it is better.
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;

  const shader = (type: number, source: string) => {
    const made = gl.createShader(type);
    if (!made) return null;
    gl.shaderSource(made, source);
    gl.compileShader(made);
    return made;
  };
  const top = shader(gl.VERTEX_SHADER, vertex);
  const paint = shader(
    gl.FRAGMENT_SHADER,
    (tone === "deep" ? deep : dawn)(inFours(SWELL), inFours(RIPPLES)),
  );
  const program = gl.createProgram();
  if (!top || !paint || !program) return null;
  gl.attachShader(program, top);
  gl.attachShader(program, paint);
  gl.bindAttribLocation(program, 0, "aCorner");
  gl.linkProgram(program);
  gl.deleteShader(top);
  gl.deleteShader(paint);
  // Asking whether the program is good would hold up the page until it is built, so first ask whether it is built.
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

  const known = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!known.has(name)) known.set(name, gl.getUniformLocation(program, name));
    return known.get(name) ?? null;
  };

  const phases = new Float32Array(WAVES.length);
  const sun = new Float32Array(4);
  const lights = new Float32Array(MOST.lights * 4);
  const rings = new Float32Array(MOST.rings * 4);
  const ringSizes = new Float32Array(MOST.rings);
  const stands = new Float32Array(MOST.standing * 4);
  const cells = new Float32Array(MOST.standing * 4);

  // Until a picture is ready the atlas is one clear pixel.
  const atlas = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, atlas);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  }
  for (const way of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
    gl.texParameteri(gl.TEXTURE_2D, way, gl.LINEAR);
  }

  let width = 1;
  let height = 1;

  return {
    resize(nextWidth, nextHeight, scale) {
      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at("uSize"), width, height);
      gl.uniform1f(at("uScale"), canvas.width / width);
    },

    stand(pictures) {
      // All of them on one texture, side by side, with a clear gutter around each.
      const gutter = 4;
      const most = 900;
      const sizes = pictures.slice(0, MOST.standing).map((picture) => {
        if (!picture?.naturalWidth) return { w: 0, h: 0 };
        const h = Math.min(most, picture.naturalHeight);
        return { w: Math.round((h * picture.naturalWidth) / picture.naturalHeight), h };
      });
      const sheet = document.createElement("canvas");
      sheet.width = Math.max(1, sizes.reduce((sum, size) => sum + size.w + gutter * 2, 0));
      sheet.height = Math.max(1, ...sizes.map((size) => size.h + gutter * 2));
      const pen = sheet.getContext("2d");
      cells.fill(0);
      let left = 0;
      sizes.forEach(({ w, h }, index) => {
        const picture = pictures[index];
        if (pen && picture && w > 0) {
          pen.drawImage(picture, left + gutter, gutter, w, h);
          cells.set(
            [(left + gutter) / sheet.width, gutter / sheet.height, w / sheet.width, h / sheet.height],
            index * 4,
          );
        }
        left += w + gutter * 2;
      });
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      gl.uniform4fv(at("uCell"), cells);
    },

    draw(frame) {
      WAVES.forEach((wave, index) => {
        phases[index] = (wave.start + wave.turn * frame.clock) % (2 * Math.PI);
      });
      sun.set([frame.sun.x, frame.sun.y, frame.sun.r, frame.sun.warmth]);
      lights.fill(0);
      frame.lights.slice(0, MOST.lights).forEach((light, index) => {
        lights.set([light.x, light.y, light.r, light.glow], index * 4);
      });
      rings.fill(0);
      ringSizes.fill(1);
      frame.rings.slice(0, MOST.rings).forEach((ring, index) => {
        rings.set([ring.x, ring.y, ring.radius, ring.strength], index * 4);
        ringSizes[index] = ring.size;
      });
      stands.fill(0);
      frame.standing.slice(0, MOST.standing).forEach((one, index) => {
        stands.set([one.x, one.width, one.height, one.shown], index * 4);
      });
      gl.uniform1f(at("uClock"), frame.clock);
      gl.uniform4fv(at("uPhase"), phases);
      gl.uniform4fv(at("uSun"), sun);
      gl.uniform4fv(at("uLight"), lights);
      gl.uniform4fv(at("uRing"), rings);
      gl.uniform1fv(at("uRingSize"), ringSizes);
      gl.uniform4fv(at("uStand"), stands);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },

    dispose() {
      gl.deleteTexture(atlas);
      gl.deleteBuffer(corners);
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
