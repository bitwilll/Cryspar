import type { QuestionsTopicId } from "@/content/types";
import { Mark, Onward, Sun, loop, step } from "../primitives";

/** The dots of a small glass: disorder without gaps, nothing in a row. */
const GLASS: ReadonlyArray<readonly [number, number]> = [
  [24.5, 14.5],
  [31.5, 18],
  [18, 21.5],
  [26, 23.5],
  [33.5, 26.5],
  [16.5, 29],
  [23.5, 31],
  [30.5, 33],
  [21, 37.5],
];

/** A far-off bird in flight: [x, y, size, wingbeat delay in seconds]. Nearest first. */
const FAMILY: ReadonlyArray<readonly [number, number, number, number]> = [
  [32.5, 23, 0.95, 0],
  [17.5, 15.5, 0.95, -0.9],
  [20.5, 34, 0.7, -0.4],
];

const SHEET = "M12 5.5h16l8 8V43H12z";

/** A small leaf, drawn from its stem outward along the x axis. */
const LEAF = "M0 0c2-2.4 5-2.4 7 0c-2 2.4-5 2.4-7 0z";

/** The young tree's leaves: [x, y, angle], each at the tip of a branch or the crown. */
const LEAVES: ReadonlyArray<readonly [number, number, number]> = [
  [17.3, 25.6, -128],
  [30.3, 19.6, -50],
  [20.4, 14.6, -118],
  [25.6, 11.8, -78],
  [29.4, 13.4, -30],
];

/**
 * One sign for each topic of /questions, keyed by the topic's id in
 * src/content/questions.ts. Each sits beside the topic's name, in the index
 * at the top of the page and over the topic's own questions, so it carries
 * no label.
 *
 * - The science: a bead of glass, its molecules scattered with no lattice.
 *   This is what vitrification makes, and what the cold then holds still.
 * - The procedure: a cooling line in four stages, each ending colder, that
 *   levels out and carries on: long-term care continues.
 * - Membership and money: a signature on a line. An agreement, signed once
 *   you and your counsel have read it.
 * - Your family: three birds flying together, one of them smaller. No sign
 *   shows a person.
 * - Legacy and the law: a written sheet, sealed at its foot.
 * - Beliefs and ethics: a small light above the horizon and its reflection,
 *   a light to steer by. The one dawn shape among the seven: these are the
 *   questions of hope.
 * - About Cryspar: a young tree on its shore, in leaf and leaning a little
 *   toward the light, as in the opening drawing of /about: the people you
 *   love, provided for, and the possibility kept open.
 *
 * Motion: each draws itself. Afterwards one part keeps moving in three of
 * them: the cooling line carries on, the birds beat their wings, and the
 * light breathes on the water. The others stay still: they are settled
 * things.
 *
 * `order` offsets the arrival, so that a list of signs plays in sequence.
 */
export function TopicMark({
  topic,
  order = 0,
  play,
  className,
}: {
  topic: QuestionsTopicId;
  order?: number;
  play?: boolean;
  className?: string;
}) {
  const at = (part: number, seconds?: number) => step(order + part, seconds);

  switch (topic) {
    case "science":
      return (
        <Mark className={className} play={play}>
          <circle cx="24" cy="25" r="17" stroke="none" className="art-fade fill-white/70" style={at(0)} />
          <circle cx="24" cy="25" r="17" pathLength={1} className="art-draw" style={at(0)} />
          {/* A glint on the glass, where the light catches it. */}
          <path
            d="M12.2 20.3a13 13 0 0 1 6.9-7.3"
            opacity="0.55"
            pathLength={1}
            className="art-draw"
            style={at(2.5, 1)}
          />
          <g stroke="none" className="fill-tide">
            {GLASS.map(([x, y], index) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="1.35" className="art-fade" style={at(1 + index * 0.18, 0.8)} />
            ))}
          </g>
        </Mark>
      );

    case "procedure":
      return (
        <Mark className={className} play={play}>
          <path d="M4.5 9L13 15.5L20 17.5L28 31L35 35.5" pathLength={1} className="art-draw" style={at(0)} />
          <g stroke="none" className="fill-tide">
            <circle cx="13" cy="15.5" r="2.1" className="art-rise" style={at(1)} />
            <circle cx="20" cy="17.5" r="2.1" className="art-rise" style={at(1.5)} />
            <circle cx="28" cy="31" r="2.1" className="art-rise" style={at(2)} />
            <circle cx="35" cy="35.5" r="2.1" className="art-rise" style={at(2.5)} />
          </g>
          {/* Held at the coldest: the line carries on, still being drawn. */}
          <Onward d="M38.5 35.5H46.5" order={order + 3} dur={5} />
        </Mark>
      );

    case "membership":
      return (
        <Mark className={className} play={play}>
          <path d="M5.5 38h37" opacity="0.55" pathLength={1} className="art-draw" style={at(0)} />
          <path
            d="M7.5 32C10 25.5 13 19.5 15.2 20.6C17.4 21.7 14 30.4 16.9 30.9C19.8 31.4 21.1 23.9 23.7 24.4C26.3 24.9 23.9 30.8 26.6 31.2C29.3 31.6 30.6 26.9 32.8 27.4C35 27.9 33.6 31.2 35.9 31.2C38 31.2 39 30.1 41 29.6"
            pathLength={1}
            className="art-draw"
            style={at(1, 1.8)}
          />
        </Mark>
      );

    case "family":
      return (
        <Mark className={className} play={play}>
          {FAMILY.map(([x, y, size, beat], index) => (
            <g key={index} transform={`translate(${x} ${y}) scale(${size})`}>
              <g className="art-flap" style={loop({ dur: 2.6 + index * 0.3, delay: beat })}>
                <path
                  d="M-9 0q4.5-6 9-1q4.5-5 9 1"
                  opacity={index === 2 ? 0.7 : undefined}
                  className="art-fade"
                  style={at(index * 0.6, 0.8)}
                />
              </g>
            </g>
          ))}
        </Mark>
      );

    case "legacy":
      return (
        <Mark className={className} play={play}>
          <path d={SHEET} stroke="none" className="art-fade fill-white/70" style={at(0)} />
          <path d={SHEET} pathLength={1} className="art-draw" style={at(0)} />
          <path d="M28 5.5v8h8" opacity="0.55" pathLength={1} className="art-draw" style={at(1)} />
          <path
            d="M17 17h14M17 22.5h14M17 28h8"
            opacity="0.55"
            pathLength={1}
            className="art-draw"
            style={at(1.5)}
          />
          {/* The seal at the foot of the sheet, with its two ribbons. */}
          <path d="M27.8 37.6l-1.5 3.6M31.2 37.6l1.5 3.6" pathLength={1} className="art-draw" style={at(2.6, 0.8)} />
          <circle cx="29.5" cy="34" r="3.9" pathLength={1} className="art-draw" style={at(2.2, 0.8)} />
          <circle cx="29.5" cy="34" r="1.5" stroke="none" className="art-fade fill-tide" style={at(2.6, 0.6)} />
        </Mark>
      );

    case "beliefs":
      return (
        <Mark className={className} play={play}>
          <Sun cx={24} cy={18.5} r={6} halo={1.8} order={order + 2} edge />
          <path d="M5 31.5h38" opacity="0.7" pathLength={1} className="art-draw" style={at(0)} />
          <g opacity="0.55">
            <g className="art-breathe" style={loop({ dur: 6 })}>
              <path d="M19.5 36.5h9" pathLength={1} className="art-draw" style={at(2.5, 1)} />
            </g>
            <g className="art-breathe" style={loop({ dur: 7.5, delay: -2.5 })}>
              <path d="M17 42h14" pathLength={1} className="art-draw" style={at(3, 1)} />
            </g>
          </g>
        </Mark>
      );

    case "about":
      return (
        <Mark className={className} play={play}>
          {/* The shore it stands on. */}
          <path d="M8.5 41.5h31" opacity="0.55" pathLength={1} className="art-draw" style={at(0)} />
          {/* The trunk, leaning a little toward the light, and its branches. */}
          <path d="M22.6 41.5C22.3 33.5 23.3 23.5 25.6 11.8" pathLength={1} className="art-draw" style={at(0.5)} />
          <path
            d="M22.8 32.2C20.4 30.7 18.4 28.4 17.3 25.6M23.4 25.8C26.2 24.6 28.8 22.4 30.3 19.6M24.4 18.4C22.5 17.6 21.2 16.2 20.4 14.6M24.9 15.6C26.7 15 28.3 14.2 29.4 13.4"
            pathLength={1}
            className="art-draw"
            style={at(1.4, 1)}
          />
          {/* Its leaves, opening in turn. */}
          {LEAVES.map(([x, y, angle], index) => (
            <g key={index} transform={`translate(${x} ${y}) rotate(${angle})`}>
              <path d={LEAF} className="art-fade fill-white/70" style={at(2.4 + index * 0.3, 0.8)} />
            </g>
          ))}
        </Mark>
      );
  }
}

/**
 * The sign for the sources at the foot of /questions, the last entry of the
 * topic index: an open book, its pages written on both sides, the published
 * sources set out to be read. It is the sign /about gives its own sources.
 * It sits beside its name, so it carries no label, and it stays still.
 */
export function SourcesMark({
  order = 0,
  play,
  className,
}: {
  order?: number;
  play?: boolean;
  className?: string;
}) {
  const at = (part: number, seconds?: number) => step(order + part, seconds);

  return (
    <Mark className={className} play={play}>
      <path
        d="M24 13.5C19.5 10 12 9.5 5.5 11V37c6.5-1.5 14-1 18.5 2.5zM24 13.5c4.5-3.5 12-4 18.5-2.5V37c-6.5-1.5-14-1-18.5 2.5z"
        stroke="none"
        className="art-fade fill-white/70"
        style={at(0)}
      />
      <path
        d="M24 13.5C19.5 10 12 9.5 5.5 11V37c6.5-1.5 14-1 18.5 2.5"
        pathLength={1}
        className="art-draw"
        style={at(0)}
      />
      <path
        d="M24 13.5c4.5-3.5 12-4 18.5-2.5V37c-6.5-1.5-14-1-18.5 2.5"
        pathLength={1}
        className="art-draw"
        style={at(0.5)}
      />
      <path d="M24 13.5v26" opacity="0.55" pathLength={1} className="art-draw" style={at(1)} />
      <path
        d="M10 18.5h9.5M10 24h9.5M10 29.5h6.5M28.5 18.5H38M28.5 24H38M28.5 29.5H38"
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={at(2)}
      />
    </Mark>
  );
}
