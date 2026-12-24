import type { Metadata } from "next";
import { MessagesView } from "@/components/portal/messages/MessagesView";
import { standingOf } from "@/components/portal/messages/standing";
import { sample } from "@/lib/account/sample";

export const metadata: Metadata = { title: "Messages" };

export default function TourMessagesPage() {
  const { messages, overview, viewer } = sample;
  const { country, interest } = overview.plan.answers;
  return (
    <MessagesView
      messages={messages}
      standing={standingOf(overview)}
      asker={{ name: viewer.name, email: viewer.email, country, interest }}
    />
  );
}
