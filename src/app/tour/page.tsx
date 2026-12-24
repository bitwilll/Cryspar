import { OverviewView } from "@/components/portal/overview/OverviewView";
import { sample } from "@/lib/account/sample";

/** Passkeys and the recovery code belong to a real account, so the tour does not count them. */
const overview = {
  ...sample.overview,
  own: sample.overview.own.filter(({ id }) => id !== "recovery" && id !== "second-passkey"),
};

export default function TourPage() {
  return (
    <OverviewView
      base="/tour"
      viewer={sample.viewer}
      overview={overview}
      people={sample.people}
      letters={sample.letters}
      documents={sample.documents}
      messages={sample.messages}
    />
  );
}
