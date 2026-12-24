import { Faq } from "@/components/site/Faq";
import { Section, TextLink } from "@/components/ui";
import { home } from "@/content/site";
import { homeQuestions, homeSources } from "./sources";

/** The questions a careful person asks first, hardest at the top. The answers are the ones /membership gives. */
export function HardQuestions() {
  const { title, link } = home.questions;

  return (
    <Section aria-labelledby="questions-title" className="pb-10 sm:pb-12 lg:pb-16">
      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="questions-title" className="type-h2">
            {title}
          </h2>
          <p className="type-body mt-6">
            <TextLink href={link.href} className="font-medium">
              {link.label}
            </TextLink>
          </p>
        </div>
        <Faq
          items={homeQuestions}
          sources={homeSources}
          basePath=""
          className="lg:col-span-7 lg:col-start-6"
        />
      </div>
    </Section>
  );
}
