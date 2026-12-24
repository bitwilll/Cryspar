import { Section, TextLink } from "@/components/ui";
import { hope } from "@/content";
import css from "./FrontierSection.module.css";
import { HopeMarks } from "./parts";
import { Reading } from "./Reading";
import { WholePerson } from "./WholePerson";

/**
 * What is left to solve, told as work worth doing. Beside it stands a whole
 * person, with the kidney of the section before lit in them at its true size;
 * the problem being read lights the part of the body it is about. On a phone
 * each problem has its own small figure.
 */
export function FrontierSection() {
  const { anchor, title, lede, alt, caption, problems } = hope.frontier;

  return (
    <Section id={anchor} aria-labelledby="frontier-title">
      <Reading className={css.frontier}>
        <div data-stays="" className={css.stays}>
          <h2 id="frontier-title" className="type-h1">
            {title}
          </h2>
          <p className="type-lede mt-6 max-w-[34rem] text-fathom">{lede}</p>
          <figure className={css.figure}>
            <div className={css.tall}>
              <WholePerson alt={alt} sizes="12rem" className="h-full" />
            </div>
            <figcaption className="type-small text-fathom">{caption}</figcaption>
          </figure>
        </div>
        <ol>
          {problems.map((problem) => (
            <li key={problem.id} data-reads={problem.id} className={css.problem}>
              <h3 className={css.name}>{problem.title}</h3>
              <div>
                <p className="type-body text-fathom">
                  {problem.body}
                  <HopeMarks ids={problem.sourceIds} />
                </p>
                {problem.link ? (
                  <p className="type-body mt-4">
                    <TextLink href={problem.link.href} className="font-medium">
                      {problem.link.label}
                    </TextLink>
                  </p>
                ) : null}
              </div>
              <span aria-hidden="true" className="lg:hidden print:hidden">
                <WholePerson lit={problem.id} sizes="5rem" />
              </span>
            </li>
          ))}
        </ol>
      </Reading>
    </Section>
  );
}
