const TITLE = /^(dr|prof|professor|mrs?|ms|mx|miss|rev|sir|dame|lord|lady)$/i;

/**
 * What to call someone: what they asked for or, until they have said, the
 * first word of their name that is neither a title nor an initial.
 */
export function calledBy(name: string, callName = ""): string {
  const first = name.split(" ").find((word) => word && !word.endsWith(".") && !TITLE.test(word));
  return callName.trim() || first || name;
}
