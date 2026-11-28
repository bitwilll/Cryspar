/* The same seeded generator as the hero, so the drawing is identical on every render. */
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

const RADIUS = 92;
const CENTER = 100;

/* Disorder without gaps: a grid with every point nudged off its place. */
const scattered = (() => {
  const random = seeded(125);
  const points: Array<{ x: number; y: number }> = [];
  const step = 15;
  for (let gx = CENTER - RADIUS; gx <= CENTER + RADIUS; gx += step) {
    for (let gy = CENTER - RADIUS; gy <= CENTER + RADIUS; gy += step) {
      const x = gx + (random() - 0.5) * 11;
      const y = gy + (random() - 0.5) * 11;
      if (Math.hypot(x - CENTER, y - CENTER) < RADIUS - 6) {
        points.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });
      }
    }
  }
  return points;
})();

function Lens({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={label} className="w-full max-w-[13rem]">
      {children}
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RADIUS}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.25"
      />
    </svg>
  );
}

/** Two views of cold water: ordered into crystal, or held still as a glass. */
export function IceAndGlass() {
  return (
    <div className="grid grid-cols-2 gap-6 text-tide sm:gap-10">
      <figure>
        <Lens label="Diagram: water frozen into an ordered lattice of ice crystals">
          <defs>
            <pattern id="ice-lattice" width="36" height="20.78" patternUnits="userSpaceOnUse">
              <path
                d="M0 10.39 6 0h12l6 10.39-6 10.39H6zM24 10.39h12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
              />
            </pattern>
            <clipPath id="ice-lens">
              <circle cx={CENTER} cy={CENTER} r={RADIUS} />
            </clipPath>
          </defs>
          <rect width="200" height="200" fill="url(#ice-lattice)" clipPath="url(#ice-lens)" />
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
          {scattered.map((point) => (
            <circle
              key={`${point.x}-${point.y}`}
              cx={point.x}
              cy={point.y}
              r="2.1"
              fill="currentColor"
            />
          ))}
        </Lens>
        <figcaption className="mt-4">
          <span className="type-h4 block text-abyss">Vitrified</span>
          <span className="type-small mt-1 block text-fathom">
            Water is held still as a glass, with no crystals.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}
