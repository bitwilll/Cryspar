import { SourceMarks } from "@/components/site/SourceMarks";
import { hope } from "@/content";

/** Citation marks that point to the sources at the foot of /hope. */
export function HopeMarks({ ids }: { ids: string[] }) {
  return <SourceMarks ids={ids} sources={hope.sources} basePath="" />;
}
