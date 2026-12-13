import { Onward, Plate, step } from "../primitives";

/* The letter's page, and the column its writing keeps to. */
const PAGE = { x: 80, y: 28, width: 150, height: 188 } as const;
const LEFT = PAGE.x + 20;

/*
 * The handwriting, as words of these lengths, line by line. With the gaps,
 * no line is wider than the writing column (110). The last line is the one
 * still being written: one word, then the line carries on.
 */
const LINES = [
  [22, 30, 16, 24],
  [28, 16, 36, 12],
  [18, 26, 22, 26],
  [36, 20, 26],
  [24, 18, 28, 20],
] as const;
const LINE_GAP = 20;
const FIRST_LINE = PAGE.y + 56;
const WORD_GAP = 6;

/** One handwritten word: a low, even wave along the line, about `length` long. */
function word(x: number, y: number, length: number): string {
  const half = 3.5;
  const waves = Math.max(1, Math.floor(length / half) - 1);
  return `M${x} ${y}q${half / 2} -1.6 ${half} 0${`t${half} 0`.repeat(waves)}`;
}

/** A line of words, from the left of the writing column. */
function line(words: readonly number[], y: number): string {
  let x = LEFT;
  return words
    .map((length) => {
      const d = word(x, y, length);
      x += length + WORD_GAP;
      return d;
    })
    .join("");
}

/**
 * Letters forward, on /families: a letter still being written, and a sealed
 * envelope beside it, ready for someone you love. The letter's last line is
 * a line still being drawn: it carries on in travelling dashes, because the
 * letter is not finished, and it is yours to finish.
 *
 * Nothing is shown being read, received or opened, and no hand is drawn. The
 * words beside it say what it stands for, so it carries no label. It has no
 * dawn: the closing scene that follows it is the warmest light on the page.
 *
 * Motion: the page and the envelope draw, the writing follows line by line,
 * then the seal settles. Afterwards only the last line moves, carrying on.
 */
export function LetterInProgress({ className, play }: { className?: string; play?: boolean }) {
  const lastY = FIRST_LINE + LINES.length * LINE_GAP;
  const lastWord = 30;
  const envelope = { x: PAGE.x + PAGE.width - 10, y: 150, width: 110, height: 72 };
  const seal = { x: envelope.x + envelope.width / 2, y: envelope.y + 41 };

  /*
   * The page's edge stops where the envelope stands in front of it, so no
   * line shows through the envelope: from the envelope's left side, along the
   * bottom, up, across the top and down to the envelope's top.
   */
  const right = PAGE.x + PAGE.width;
  const bottom = PAGE.y + PAGE.height;
  const pageEdge = `M${envelope.x} ${bottom}H${PAGE.x + 3}a3 3 0 0 1-3-3V${PAGE.y + 3}a3 3 0 0 1 3-3H${right - 3}a3 3 0 0 1 3 3V${envelope.y}`;

  return (
    <Plate viewBox="40 16 330 218" className={className} play={play}>
      {/* The page. */}
      <rect
        x={PAGE.x}
        y={PAGE.y}
        width={PAGE.width}
        height={PAGE.height}
        rx="3"
        stroke="none"
        className="art-fade fill-white/70"
        style={step(0)}
      />
      <path d={pageEdge} pathLength={1} className="art-draw" style={step(0)} />

      {/* The greeting, then the lines written so far. */}
      <path d={word(LEFT, PAGE.y + 30, 38)} pathLength={1} className="art-draw" style={step(1)} />
      {LINES.map((words, index) => (
        <path
          key={index}
          d={line(words, FIRST_LINE + index * LINE_GAP)}
          opacity="0.55"
          pathLength={1}
          className="art-draw"
          style={step(1.4 + index * 0.4)}
        />
      ))}

      {/* The line still being written: one word, and then it carries on. */}
      <path
        d={word(LEFT, lastY, lastWord)}
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(3.4)}
      />
      <Onward d={`M${LEFT + lastWord + WORD_GAP} ${lastY}H${PAGE.x + PAGE.width - 20}`} order={3.8} dur={6} />

      {/* The envelope, sealed and set beside the page. */}
      <rect
        x={envelope.x}
        y={envelope.y}
        width={envelope.width}
        height={envelope.height}
        rx="3"
        stroke="none"
        className="art-fade fill-white/70"
        style={step(2)}
      />
      <rect
        x={envelope.x}
        y={envelope.y}
        width={envelope.width}
        height={envelope.height}
        rx="3"
        pathLength={1}
        className="art-draw"
        style={step(2)}
      />
      <path
        d={`M${envelope.x + 1.5} ${envelope.y + 1.5}L${seal.x} ${seal.y}L${envelope.x + envelope.width - 1.5} ${envelope.y + 1.5}`}
        pathLength={1}
        className="art-draw"
        style={step(2.6)}
      />
      <path
        d={`M${envelope.x + 1.5} ${envelope.y + envelope.height - 1.5}l32-26M${envelope.x + envelope.width - 1.5} ${envelope.y + envelope.height - 1.5}l-32-26`}
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(3)}
      />
      <g className="art-rise" style={step(4.2, 0.9)}>
        <circle cx={seal.x} cy={seal.y} r="7" className="fill-white/70" />
        <circle cx={seal.x} cy={seal.y} r="2.4" stroke="none" className="fill-tide" />
      </g>
    </Plate>
  );
}
