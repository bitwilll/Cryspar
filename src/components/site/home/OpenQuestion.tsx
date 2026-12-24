import { Reveal } from "@/components/art/Reveal";
import { Container } from "@/components/ui";
import { home } from "@/content/site";
import css from "./home.module.css";

/** The page's one statement. Its second sentence does what it says: a line goes on from the last word, off the page. */
export function OpenQuestion() {
  const { closes, opens, under } = home.statement;
  const words = opens.split(" ");
  const last = words.pop();

  return (
    <section className="overflow-x-clip py-24 sm:py-32 lg:py-40">
      <Container>
        <Reveal>
          <p className="font-serif text-[clamp(2.125rem,1.3rem+3.4vw,4rem)] leading-[1.14] font-light tracking-[-0.02em] text-balance text-abyss">
            <span className="block">{closes} </span>
            <span className="block max-sm:max-w-[16rem]">
              {words.join(" ")} <span className={css.open}>{last}</span>
            </span>
          </p>
          <p className="type-lede mt-10 max-w-[36rem] text-fathom lg:mt-14 lg:ml-[calc(50%+1.25rem)]">
            {under}
          </p>
        </Reveal>
      </Container>
    </section>
  );
}
