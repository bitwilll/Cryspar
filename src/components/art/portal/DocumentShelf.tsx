import type { CSSProperties } from "react";
import { Plate, loop, step } from "../primitives";

/**
 * A place in the arrival for a part that sits inside a looping group. The
 * loop's timing is inherited, so the arrival has to state its own length or
 * it would take as long as one turn of the loop.
 */
function arrive(index: number, dur = 1.4): CSSProperties {
  return { ...step(index), "--art-dur": `${dur}s` } as CSSProperties;
}


const SHELF = 104;
const WIDTH = 22;
const HEIGHT = 30;
const LIFT = 18;

/**
 * The documents as sheets standing on one line, in the order of the list.
 * The ones that are waiting on someone are lifted out of the row and hang
 * there until they are dealt with.
 *
 * It restates the sentence beside it, so it carries no label.
 *
 * Motion: the line draws, the sheets arrive one after another, and the lifted
 * ones float.
 */
export function DocumentShelf({
  waiting,
  className,
  play,
}: {
  /** One entry per document, in list order: true when it needs attention. */
  waiting: boolean[];
  className?: string;
  play?: boolean;
}) {
  const count = waiting.length;
  const gap = count > 1 ? Math.min(12, (208 - count * WIDTH) / (count - 1)) : 0;
  const span = count * WIDTH + (count - 1) * gap;
  const left = (240 - span) / 2;

  return (
    <Plate viewBox="0 46 240 66" className={className} play={play}>
      <line x1="6" x2="234" y1={SHELF} y2={SHELF} opacity="0.7" pathLength={1} className="art-draw" style={step(0)} />

      {waiting.map((lifted, index) => {
        const x = Number((left + index * (WIDTH + gap)).toFixed(1));
        const y = SHELF - HEIGHT - (lifted ? LIFT : 0);
        // The sheets follow one another closely, so a long list still arrives in good time.
        const arrives = 1 + index * Math.min(0.9, 5.5 / Math.max(1, count - 1));
        const outline = `M${x + 1.5} ${y}h13.5l7 7v21.5a1.5 1.5 0 0 1-1.5 1.5h-19a1.5 1.5 0 0 1-1.5-1.5v-27a1.5 1.5 0 0 1 1.5-1.5z`;
        const sheet = (
          <>
            <path d={outline} stroke="none" className="art-fade fill-white/70" style={arrive(arrives)} />
            <path d={outline} pathLength={1} className="art-draw" style={arrive(arrives)} />
            <path
              d={`M${x + 15} ${y}v7h7`}
              opacity="0.55"
              pathLength={1}
              className="art-draw"
              style={arrive(arrives + 1)}
            />
            <path
              d={`M${x + 5} ${y + 15.5}h12M${x + 5} ${y + 21.5}h7`}
              opacity={lifted ? 0.3 : 0.55}
              pathLength={1}
              className="art-draw"
              style={arrive(arrives + 1.5)}
            />
          </>
        );
        return lifted ? (
          <g key={index}>
            {/* Where it will stand once it is done. */}
            <path
              d={`M${x + 4} ${SHELF - 6}h${WIDTH - 8}`}
              opacity="0.3"
              pathLength={1}
              className="art-draw"
              style={step(arrives + 1.5)}
            />
            <g className="art-float" style={loop({ dur: 8, delay: -index * 2.5 })}>
              {sheet}
            </g>
          </g>
        ) : (
          <g key={index}>{sheet}</g>
        );
      })}
    </Plate>
  );
}
