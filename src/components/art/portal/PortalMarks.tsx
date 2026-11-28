import type { CSSProperties } from "react";
import { Mark, loop, step } from "../primitives";

/**
 * The portal's signs. Each one sits beside the name of the thing it stands
 * for, so they are decorative and carry no label.
 *
 * Sections:   vault, legacy, documents
 * Legacy:     reserve, heirs, bitwill, directives
 * Letters:    myself, family, waker (who a letter is for)
 *
 * No sign shows a person. Heirs and family are drawn as what joins them: a
 * line that branches, rings that link.
 *
 * Motion: each draws itself. Where a sign has a point of light it breathes;
 * the letter to the far side keeps travelling.
 */
export type PortalMarkName =
  | "vault"
  | "legacy"
  | "documents"
  | "reserve"
  | "heirs"
  | "bitwill"
  | "directives"
  | "myself"
  | "family"
  | "waker";

/**
 * A place in the arrival for a part that sits inside a looping group. The
 * loop's timing is inherited, so the arrival has to state its own length or
 * it would take as long as one turn of the loop.
 */
function arrive(index: number, dur = 1.4): CSSProperties {
  return { ...step(index), "--art-dur": `${dur}s` } as CSSProperties;
}

const SHEET = "M15 6h12l8 8v26a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z";

/** The dawn point of a sign: it arrives last and breathes. */
function Light({ cx, cy, r = 3.25, order = 4 }: { cx: number; cy: number; r?: number; order?: number }) {
  return (
    <g className="art-breathe" style={{ ...loop({ dur: 8 }), "--art-low": 0.55 } as CSSProperties}>
      <circle cx={cx} cy={cy} r={r} stroke="none" className="art-fade fill-dawn" style={arrive(order)} />
    </g>
  );
}

function Sheet() {
  return (
    <>
      <path d={SHEET} stroke="none" className="art-fade fill-white/70" style={step(0)} />
      <path d={SHEET} pathLength={1} className="art-draw" style={step(0)} />
      <path d="M27 6v8h8" opacity="0.55" pathLength={1} className="art-draw" style={step(2)} />
    </>
  );
}

export function PortalMark({
  name,
  play,
  className,
}: {
  name: PortalMarkName;
  play?: boolean;
  className?: string;
}) {
  switch (name) {
    /* A storage vessel and its liquid line. */
    case "vault":
      return (
        <Mark className={className} play={play}>
          <path
            d="M12 27h24v11a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z"
            stroke="none"
            className="art-fade fill-sky/60"
            style={step(2)}
          />
          <path d="M19 6h10" pathLength={1} className="art-draw" style={step(0)} />
          <path
            d="M20.5 6v5.5c0 4.5-8.5 4-8.5 10.5v16a4 4 0 0 0 4 4h16a4 4 0 0 0 4-4V22c0-6.5-8.5-6-8.5-10.5V6"
            pathLength={1}
            className="art-draw"
            style={step(0)}
          />
          <path d="M12 27h24" pathLength={1} className="art-draw" style={step(2)} />
          <g opacity="0.55">
            <g className="art-breathe" style={loop({ dur: 7 })}>
              <path d="M17 33.5h9" pathLength={1} className="art-draw" style={arrive(4)} />
            </g>
          </g>
        </Mark>
      );

    /* One path that becomes two: one ends now, one is kept for the light. */
    case "legacy":
      return (
        <Mark className={className} play={play}>
          <path d="M24 42V32" pathLength={1} className="art-draw" style={step(0)} />
          <path d="M24 32C24 22 11 25 11 15" pathLength={1} className="art-draw" style={step(1)} />
          <path d="M24 32C24 22 37 25 37 15" pathLength={1} className="art-draw" style={step(1)} />
          <circle cx="11" cy="10.75" r="3.5" pathLength={1} className="art-draw fill-white/70" style={step(3)} />
          <Light cx={37} cy={10.75} r={3.75} />
        </Mark>
      );

    /* A sheet of writing. */
    case "documents":
      return (
        <Mark className={className} play={play}>
          <Sheet />
          <path
            d="M18 22h12M18 28h12M18 34h7"
            opacity="0.55"
            pathLength={1}
            className="art-draw"
            style={step(3)}
          />
        </Mark>
      );

    /* A whole with one part set aside. */
    case "reserve":
      return (
        <Mark className={className} play={play}>
          <path
            d="M24 24V8A16 16 0 0 1 36.94 33.4z"
            stroke="none"
            className="art-fade fill-tide/10"
            style={step(2)}
          />
          <circle cx="24" cy="24" r="16" pathLength={1} className="art-draw" style={step(0)} />
          <path d="M24 8V24L36.94 33.4" pathLength={1} className="art-draw" style={step(2)} />
          <Light cx={32.5} cy={19.75} r={2.75} />
        </Mark>
      );

    /* One line that branches to each of them. */
    case "heirs":
      return (
        <Mark className={className} play={play}>
          <path d="M24 42V31" pathLength={1} className="art-draw" style={step(0)} />
          <path d="M24 31C24 22 10 24 10 15.5" pathLength={1} className="art-draw" style={step(1)} />
          <path d="M24 31V15.5" pathLength={1} className="art-draw" style={step(1)} />
          <path d="M24 31C24 22 38 24 38 15.5" pathLength={1} className="art-draw" style={step(1)} />
          {[10, 24, 38].map((cx, index) => (
            <circle
              key={cx}
              cx={cx}
              cy="11.5"
              r="3.5"
              className="art-rise fill-white/70"
              style={step(3 + index)}
            />
          ))}
        </Mark>
      );

    /* A dial: the window runs round it, to the point where a check-in is due. */
    case "bitwill":
      return (
        <Mark className={className} play={play}>
          <circle cx="24" cy="24" r="16" opacity="0.3" pathLength={1} className="art-draw" style={step(0)} />
          <path d="M24 8A16 16 0 1 1 16 37.86" pathLength={1} className="art-draw" style={step(1)} />
          <path d="M24 14.5V24l6 4" opacity="0.55" pathLength={1} className="art-draw" style={step(3)} />
          <Light cx={16} cy={37.86} r={3.5} order={5} />
        </Mark>
      );

    /* A sheet that has been signed. */
    case "directives":
      return (
        <Mark className={className} play={play}>
          <Sheet />
          <path d="M18 22h12M18 27.5h8" opacity="0.55" pathLength={1} className="art-draw" style={step(3)} />
          <path
            d="M18 36.5c2.5-5 4 2 6-1.5s2.5 2.5 6 .5"
            pathLength={1}
            className="art-draw"
            style={step(5)}
          />
        </Mark>
      );

    /* A light and its reflection: to myself. */
    case "myself":
      return (
        <Mark className={className} play={play}>
          <path d="M6 28h36" pathLength={1} className="art-draw" style={step(0)} />
          <circle cx="24" cy="15" r="9" pathLength={1} className="art-draw" style={step(1)} />
          <path d="M16.5 33.5h15" opacity="0.55" pathLength={1} className="art-draw" style={step(3)} />
          <path d="M19.5 38.5h9M22 43.5h4" opacity="0.3" pathLength={1} className="art-draw" style={step(4)} />
        </Mark>
      );

    /* Rings that link: to my family. */
    case "family":
      return (
        <Mark className={className} play={play}>
          <circle cx="16.5" cy="19" r="8.5" pathLength={1} className="art-draw" style={step(0)} />
          <circle cx="31.5" cy="19" r="8.5" pathLength={1} className="art-draw" style={step(1)} />
          <circle cx="24" cy="31.5" r="8.5" pathLength={1} className="art-draw" style={step(2)} />
        </Mark>
      );

    /* From here to a far point: to whoever is there. */
    case "waker":
      return (
        <Mark className={className} play={play}>
          <path d="M5 38h38" opacity="0.55" pathLength={1} className="art-draw" style={step(0)} />
          <circle cx="9" cy="30" r="3" pathLength={1} className="art-draw fill-white/70" style={step(1)} />
          <g className="art-fade" style={step(2)}>
            <path
              d="M12.5 27C18 10 31 10 36 26.5"
              opacity="0.7"
              strokeDasharray="2 4"
              className="art-flow"
              style={loop({ dur: 6 })}
            />
          </g>
          <circle cx="39" cy="30" r="3.5" stroke="none" className="art-fade fill-dawn" style={step(4)} />
        </Mark>
      );
  }
}
