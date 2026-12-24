import type { ReactNode } from "react";

/**
 * One part of a page, under a line of its own. Where there is room its heading
 * stands in the margin, and stays in sight while a long list moves past it.
 * In a narrow column the heading stands above.
 */
export function Part({
  id,
  title,
  note,
  children,
}: {
  /** The address of this part: "#documents". Its heading is `<id>-title` and can take the focus. */
  id: string;
  title: ReactNode;
  /** Under the heading, when something has to be said about all of it. */
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="@container border-t border-abyss/15">
      <div className="grid gap-x-12 gap-y-4 pt-6 pb-11 @4xl:grid-cols-[17rem_minmax(0,1fr)] @4xl:pt-7 @4xl:pb-12">
        <div className="@4xl:sticky @4xl:top-8 @4xl:self-start">
          <h2 id={`${id}-title`} tabIndex={-1} className="type-h3 outline-none wrap-anywhere">
            {title}
          </h2>
          {note ? <div className="type-small mt-1.5 max-w-[36rem] text-fathom">{note}</div> : null}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
