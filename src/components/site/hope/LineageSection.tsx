import { Section, TextLink } from "@/components/ui";
import { hope } from "@/content";
import css from "./LineageSection.module.css";
import { HopeMarks } from "./parts";

/**
 * Two things first done in 1967, as two lines that leave the same year. One
 * arrives, and is ordinary. The other runs on past the edge of the page, into
 * first light.
 */
export function LineageSection() {
  const { anchor, title, lede, year, lines, link } = hope.lineage;

  return (
    <Section id={anchor} aria-labelledby="lineage-title" className="overflow-x-clip">
      <h2 id="lineage-title" className="type-h1 max-w-[16ch] lg:max-w-none">
        {title}
      </h2>
      <p className="type-lede mt-6 max-w-[36rem] text-fathom">{lede}</p>

      <div className={css.lines}>
        <p aria-hidden="true" className={css.year}>
          {year}
        </p>
        <ul>
          {lines.map((line) => (
            <li key={line.id} className={css[line.id]}>
              <span aria-hidden="true" className={css.track} />
              <p className={css.first}>
                {line.first}
                <HopeMarks ids={line.firstSourceIds} />
              </p>
              <div>
                <p className={css.now}>
                  {line.now}
                  {line.nowSourceIds ? <HopeMarks ids={line.nowSourceIds} /> : null}
                </p>
                {line.id === "person" ? (
                  <p className="type-body mt-6">
                    <TextLink href={link.href} className="font-medium">
                      {link.label}
                    </TextLink>
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
