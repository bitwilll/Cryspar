import { Plate, loop, step } from "../primitives";

const WASH = "M52 118h136v42a16 16 0 0 1-16 16H68a16 16 0 0 1-16-16z";

/**
 * Why the vault needs refilling: the liquid stays cold by boiling away. A
 * little leaves as gas, the surface sinks, and a refill lifts it back to the
 * mark. It accompanies the paragraph beside it and carries no label.
 *
 * Motion: the vessel and the liquid arrive, then the gas keeps leaving, slowly.
 */
export function BoilOff({ className }: { className?: string }) {
  return (
    <Plate viewBox="0 0 240 190" className={className}>
      {/* Gas leaving from the surface: a faint path, and dashes travelling up it. */}
      {[
        { x: 88, dur: 10, delay: 0, order: 4 },
        { x: 120, dur: 12, delay: -4, order: 5 },
        { x: 152, dur: 11, delay: -8, order: 6 },
      ].map(({ x, dur, delay, order }) => {
        const d = `M${x} 110c-6-10 6-20 0-30s6-20 0-30s6-20 0-30`;
        return (
          <g key={x}>
            <path d={d} opacity="0.2" pathLength={1} className="art-draw" style={step(order)} />
            <g opacity="0.6" className="art-fade" style={step(order + 3)}>
              <path d={d} strokeDasharray="3 9" className="art-flow" style={loop({ dur, delay })} />
            </g>
          </g>
        );
      })}

      {/* An open vessel, close up, and the liquid in it. */}
      <path d={WASH} stroke="none" className="art-fade fill-sky/60" style={step(2)} />
      <path d={WASH} stroke="none" className="art-fade fill-tide/10" style={step(2)} />
      <path
        d="M52 52V160a16 16 0 0 0 16 16h104a16 16 0 0 0 16-16V52"
        pathLength={1}
        className="art-draw"
        style={step(0)}
      />
      <line x1="52" x2="188" y1="118" y2="118" pathLength={1} className="art-draw" style={step(3)} />

      {/* The mark a refill brings the surface back to. */}
      <path d="M60 92h120" opacity="0.3" strokeDasharray="2 6" className="art-fade" style={step(4)} />
      <g opacity="0.55">
        <path d="M188 92h16M188 118h16" pathLength={1} className="art-draw" style={step(4)} />
        <path d="M199 113.5V97" pathLength={1} className="art-draw" style={step(5)} />
        <path d="M195 101l4-4 4 4" pathLength={1} className="art-draw" style={step(6)} />
      </g>
    </Plate>
  );
}
