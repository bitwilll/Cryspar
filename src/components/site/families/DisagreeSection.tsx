import { Section } from "@/components/ui";
import type { FamiliesContent } from "@/content/types";
import { AnswerPanel, NextLink, titleId } from "./parts";

/**
 * If someone you love disagrees: why it matters in practice, stated once and
 * calmly, then what helps, as ruled rows. Then the question that often comes
 * with an objection, "Can I change my mind?", answered in the membership
 * page's own words. Plain text and no drawing: this is the page's most
 * practical part. The way on is the full list of questions.
 */
export function DisagreeSection({ disagree }: { disagree: FamiliesContent["disagree"] }) {
  const id = titleId(disagree.anchor);

  return (
    <Section id={disagree.anchor} aria-labelledby={id} rule>
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id={id} className="type-h2 max-w-[14ch]">
            {disagree.title}
          </h2>
          <p className="type-lede mt-6 max-w-[32rem] text-fathom">{disagree.lede}</p>
          <p className="type-body mt-6 max-w-[32rem] text-abyss/90">{disagree.context}</p>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <ul className="border-b border-abyss/14">
            {disagree.helps.map((help) => (
              <li key={help.title} className="border-t border-abyss/14 py-7">
                <h3 className="type-h4 text-abyss">{help.title}</h3>
                <p className="type-body mt-2 max-w-[36rem] text-fathom">{help.body}</p>
              </li>
            ))}
          </ul>

          {disagree.change ? <AnswerPanel answer={disagree.change} className="mt-12" /> : null}

          <NextLink link={disagree.link} className="mt-10" />
        </div>
      </div>
    </Section>
  );
}
