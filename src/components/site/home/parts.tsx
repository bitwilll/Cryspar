import { SourceMarks } from "@/components/site/SourceMarks";
import { homeSources } from "./sources";

/** Citation marks on the home page, numbered from the list at its foot. */
export function HomeMarks({ ids }: { ids: string[] }) {
  return <SourceMarks ids={ids} sources={homeSources} basePath="" />;
}
