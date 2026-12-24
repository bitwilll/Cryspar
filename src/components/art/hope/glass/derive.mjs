/*
 * What is made from the renders rather than rendered (see scenes.py):
 *
 *   node src/components/art/hope/glass/derive.mjs [person.svg]
 *
 * - person.webp: the outline of `figure-dawn`, to cut other pictures to it;
 * - person-warm.webp: the same figure with its blues turned to first light;
 * - person-vessels.webp: its vessels, from the SVG that `scenes.py person` draws;
 * - kidney-lit.webp: the kidney, small, in the same light;
 * - cells.svg: a tile of loose dots that repeats without a seam, a few of them lit.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = (name) => fileURLToPath(new URL(name, import.meta.url));
const figure = here("../../glass/images/figure-dawn.webp");
const webp = { quality: 82, alphaQuality: 88, effort: 6 };

async function pixels(file, size) {
  return sharp(file).resize(size).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
}

/** Turns a picture's lightness into a scale of color: [lightness, [r, g, b]] from dark to light. */
async function relit(file, size, scale, out) {
  const { data, info } = await pixels(file, size);
  for (let i = 0; i < data.length; i += 4) {
    const light = (0.5 * data[i] + 0.35 * data[i + 1] + 0.15 * data[i + 2]) / 255;
    const above = Math.max(1, scale.findIndex(([at]) => at >= light));
    const [[from, dark], [to, bright]] = [scale[above - 1], scale[above]];
    for (let c = 0; c < 3; c++) data[i + c] = dark[c] + ((bright[c] - dark[c]) * (light - from)) / (to - from);
  }
  await sharp(data, { raw: info }).webp(webp).toFile(here(out));
}

/** A white picture that is only as opaque as `alpha` says. */
async function white(alpha, { width, height }, out) {
  const data = Buffer.alloc(width * height * 4, 255);
  alpha.forEach((value, i) => (data[i * 4 + 3] = value));
  await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ quality: 40, alphaQuality: 60, effort: 6 })
    .toFile(here(out));
}

async function outline() {
  const { data, info } = await pixels(figure, { width: 276 });
  await white(data.filter((_, i) => i % 4 === 3), info, "person.webp");
}

async function vessels(svg) {
  const { data, info } = await pixels(figure, {});
  const { width, height } = info;
  const drawn = (await readFile(svg, "utf8")).replace(
    "<svg ",
    `<svg preserveAspectRatio="none" width="${width * 2}" height="${height * 2}" `,
  );
  const lines = await pixels(Buffer.from(drawn), { width, height, fit: "fill" });
  const alpha = Uint8Array.from({ length: width * height }, (_, i) => (lines.data[i * 4 + 3] * data[i * 4 + 3]) / 255);
  await white(alpha, info, "person-vessels.webp");
}

async function cells({ size = 72, apart = 3.5, litApart = 11 } = {}) {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const around = (d) => Math.min(Math.abs(d), size - Math.abs(d));
  const far = (a, b, by) => Math.hypot(around(a[0] - b[0]), around(a[1] - b[1])) >= by;
  const dots = [];
  for (let missed = 0; missed < 25000; missed++) {
    const dot = [random() * size, random() * size];
    if (dots.every((other) => far(dot, other, apart))) {
      dots.push(dot);
      missed = 0;
    }
  }
  const lit = [];
  for (const dot of dots) if (lit.every((other) => far(dot, other, litApart))) lit.push(dot);
  // A dot on an edge is drawn again on the edge across from it.
  const path = (list) =>
    list
      .flatMap(([x, y]) => [-size, 0, size].flatMap((dx) => [-size, 0, size].map((dy) => [x + dx, y + dy])))
      .filter((p) => p.every((v) => v > -2 && v < size + 2))
      .map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`)
      .join("");
  const plain = dots.filter((dot) => !lit.includes(dot));
  await writeFile(
    here("cells.svg"),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none" stroke-linecap="round"><path stroke="#fff" stroke-opacity=".88" stroke-width="1.7" d="${path(plain)}"/><path stroke="#ffd98f" stroke-width="2.5" d="${path(lit)}"/></svg>\n`,
  );
}

await outline();
await relit(
  figure,
  { width: 360 },
  [
    [0, [196, 116, 30]],
    [0.2, [232, 160, 70]],
    [0.36, [248, 196, 118]],
    [0.5, [255, 224, 164]],
    [0.62, [255, 238, 199]],
    [0.78, [255, 247, 226]],
    [1, [255, 255, 253]],
  ],
  "person-warm.webp",
);
await relit(
  here("kidney.webp"),
  { height: 200 },
  [
    [0, [214, 128, 30]],
    [0.45, [246, 176, 84]],
    [0.72, [255, 208, 143]],
    [0.88, [255, 232, 190]],
    [1, [255, 255, 250]],
  ],
  "kidney-lit.webp",
);
await cells();
if (process.argv[2]) await vessels(process.argv[2]);
