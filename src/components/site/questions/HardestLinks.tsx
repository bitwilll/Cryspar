/**
 * Under the lede: the hardest questions, each a link straight to its answer
 * further down, for a reader who wants those answered before anything else.
 */
export function HardestLinks({
  title,
  questions,
}: {
  title: string;
  questions: Array<{ id: string; q: string }>;
}) {
  if (questions.length === 0) return null;

  return (
    <nav aria-labelledby="hardest-title" className="max-w-[40rem]">
      <p id="hardest-title" className="type-label text-fathom">
        {title}
      </p>
      <ul className="mt-3 flex flex-wrap gap-x-7 gap-y-2.5">
        {questions.map((question) => (
          <li key={question.id}>
            <a
              href={`#${question.id}`}
              className="link font-serif text-[1.1875rem] leading-snug text-abyss"
            >
              {question.q}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
