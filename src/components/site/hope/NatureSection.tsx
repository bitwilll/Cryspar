import Image from "next/image";
import tardigrade from "@/components/art/hope/glass/tardigrade.webp";
import { Section } from "@/components/ui";
import { hope } from "@/content";
import { HopeMarks } from "./parts";

/** Three sentences from nature, beside an animal most readers have never seen. */
export function NatureSection() {
  const { title, items, alt, caption, captionSourceIds } = hope.nature;

  return (
    <Section aria-labelledby="nature-title" className="overflow-x-clip">
      <h2 id="nature-title" className="type-h1">
        {title}
      </h2>
      <div className="mt-12 grid items-center gap-x-10 gap-y-14 lg:mt-16 lg:grid-cols-12">
        {/* It leans out of the column, and stops a little short of the window's edge: its face is at that end. */}
        <figure className="lg:order-2 lg:col-span-7 lg:-mr-8 xl:mr-[calc(-1*clamp(3rem,50vw-37rem,7rem))]">
          <Image src={tardigrade} alt={alt} sizes="(min-width: 64rem) 48rem, 92vw" className="h-auto w-full" draggable={false} />
          <figcaption className="type-small mt-5 max-w-[24rem] text-fathom lg:ml-16">
            {caption}
            <HopeMarks ids={captionSourceIds} />
          </figcaption>
        </figure>
        <ul className="space-y-9 lg:col-span-5">
          {items.map((item) => (
            <li
              key={item.id}
              className="font-serif text-[clamp(1.375rem,1.15rem+0.95vw,1.875rem)] leading-[1.28] font-light tracking-[-0.01em] text-pretty"
            >
              {item.text}
              <HopeMarks ids={item.sourceIds} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
