import { membership, theChoice } from "@/content";

/**
 * Three example plans: each situation as one large sentence, answered by the
 * membership that would fit. Illustrations, never members' stories.
 */
export function Examples() {
  const { fields, items } = theChoice.examples;

  return (
    <ol className="border-b border-abyss/14">
      {items.map(({ id, tier, situation, parts, family }) => (
        <li
          key={id}
          className="grid gap-x-10 gap-y-6 border-t border-abyss/14 py-9 lg:grid-cols-12 lg:py-12"
        >
          <h3 className="font-serif text-[clamp(1.75rem,1.2rem+2.1vw,2.875rem)] leading-[1.14] font-light tracking-[-0.016em] text-balance lg:col-span-7 lg:pr-6">
            {situation}{" "}
            <span className="text-tide">{membership.tiers.find((one) => one.id === tier)?.name}.</span>
          </h3>
          <dl className="grid content-start gap-5 lg:col-span-5 lg:pt-2">
            <div>
              <dt className="type-body font-medium">{fields.parts}</dt>
              <dd className="type-body mt-0.5 text-fathom">{parts}</dd>
            </div>
            <div>
              <dt className="type-body font-medium">{fields.family}</dt>
              <dd className="type-body mt-0.5 text-fathom">{family}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ol>
  );
}
