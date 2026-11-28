import { useId } from "react";
import { Plate, step } from "@/components/art/primitives";
import { Reveal } from "@/components/art/Reveal";
import { scatter } from "@/components/art/science/scatter";

const RADIUS = 92;
const CENTER = 100;

/*
 * The ice lattice: a honeycomb with one cell centred in the lens. It is drawn
 * as level zigzag rows joined by short uprights, so that each row can draw
 * itself and the crystal can grow outward from the middle.
 */
const SIDE = 12;
const HALF = (SIDE * Math.sqrt(3)) / 2;
const round = (value: number) => Math.round(value * 100) / 100;

const lattice = Array.from({ length: 13 }, (_, index) => {
  const row = index - 6;
  const top = CENTER - SIDE + row * SIDE * 1.5;
  const columns = Array.from({ length: 21 }, (_, column) => column - 10);
  const isLow = (column: number) => Math.abs(column + row) % 2 === 1;

  const zigzag = columns
    .map((column, at) => {
      const x = round(CENTER + column * HALF);
      const y = isLow(column) ? top + SIDE / 2 : top;
      return `${at === 0 ? "M" : "L"}${x} ${y}`;
    })
    .join("");

  const uprights = columns
    .filter(isLow)
    .map((column) => `M${round(CENTER + column * HALF)} ${top + SIDE / 2}v${SIDE}`)
    .join("");

  return { row, zigzag, uprights, order: Math.abs(row) * 1.2 };
});

/* Disorder without gaps: the same water, with every molecule off the grid. */
const glass = scatter({ cx: CENTER, cy: CENTER, r: RADIUS - 9, gap: 13.5, seed: 125 });

function Lens({ children, label }: { children: React.ReactNode; label: string }) {
  const clip = useId();
  return (
    <Plate viewBox="0 0 200 200" label={label} className="max-w-[13rem]">
      <defs>
        <clipPath id={clip}>
          <circle cx={CENTER} cy={CENTER} r={RADIUS} />
        </clipPath>
      </defs>
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RADIUS}
        stroke="none"
        className="art-fade fill-white/70"
        style={step(0)}
      />
      <g clipPath={`url(#${clip})`}>{children}</g>
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RADIUS}
        opacity="0.55"
        transform={`rotate(-90 ${CENTER} ${CENTER})`}
        pathLength={1}
        className="art-draw"
        style={step(0)}
      />
    </Plate>
  );
}

/**
 * Two views of cold water: ordered into crystal, or held still as a glass.
 *
 * Motion: on the left the lattice draws itself row by row, outward from the
 * middle, the way a crystal grows. On the right the dots settle into place
 * from the bottom up and then do not move again.
 */
export function IceAndGlass() {
  return (
    <Reveal className="grid grid-cols-2 gap-6 sm:gap-10">
      <figure>
        <Lens label="Diagram: water frozen into an ordered lattice of ice crystals">
          {lattice.map((line) => (
            <g key={line.row}>
              <path d={line.zigzag} pathLength={1} className="art-draw" style={step(line.order)} />
              <path
                d={line.uprights}
                pathLength={1}
                className="art-draw"
                style={step(line.order + 0.6)}
              />
            </g>
          ))}
        </Lens>
        <figcaption className="mt-4">
          <span className="type-h4 block text-abyss">Frozen</span>
          <span className="type-small mt-1 block text-fathom">
            Water orders itself into ice crystals.
          </span>
        </figcaption>
      </figure>

      <figure>
        <Lens label="Diagram: water vitrified into a disordered glass with no crystals">
          <g stroke="none" fill="currentColor">
            {glass.map((point) => (
              <circle
                key={`${point.x}-${point.y}`}
                cx={point.x}
                cy={point.y}
                r="2.1"
                className="art-rise"
                style={step(1 + Math.round(point.rank * 9))}
              />
            ))}
          </g>
        </Lens>
        <figcaption className="mt-4">
          <span className="type-h4 block text-abyss">Vitrified</span>
          <span className="type-small mt-1 block text-fathom">
            Water is held still as a glass, with no crystals.
          </span>
        </figcaption>
      </figure>
    </Reveal>
  );
}
