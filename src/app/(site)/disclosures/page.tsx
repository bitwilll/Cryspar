import { pageMetadata } from "@/lib/site";
import { PlainSheet } from "@/components/art/pages/PlainSheet";
import { PageIntro } from "@/components/site/PageParts";
import { Container, TextLink } from "@/components/ui";

export const metadata = pageMetadata({
  title: "Disclosures and privacy",
  description:
    "The status of cryopreservation, prices and payment, BitWill, the portal preview and privacy, stated plainly.",
  path: "/disclosures",
});

/*
 * “About cryopreservation” is the full statement of the procedure’s status,
 * one of the four places the site states it. Keep its wording as it is: the
 * footer, the membership terms and the consultation consent say the same in
 * fewer words.
 */
const sections = [
  {
    id: "cryopreservation",
    title: "About cryopreservation",
    paragraphs: [
      "Cryopreservation is an experimental procedure. It is not a recognized medical treatment.",
      "No person, and no other mammal, has been revived after whole-body cryopreservation, and revival is not possible with today’s medicine. Cryspar does not promise that revival will become possible, or that it will be attempted.",
      "Preservation can begin only after legal death has been pronounced. The law on the care of human remains differs between countries, and your own circumstances are reviewed before you join.",
    ],
  },
  {
    id: "advice",
    title: "Not advice",
    paragraphs: [
      "Nothing on this website is medical, legal, tax or financial advice. Decisions about your health, your estate and your assets belong with your own physician and lawyers, and we encourage you to bring them into the conversation.",
    ],
  },
  {
    id: "payment",
    title: "Prices and payment",
    paragraphs: [
      "Prices on this website are in US dollars, and Continuum is agreed privately. The terms that bind you and Cryspar are the ones in a signed membership agreement, and nothing here is an offer capable of acceptance.",
      "Bitcoin figures are indicative conversions from a public price feed. The amount paid is fixed at the rate agreed on the day of settlement.",
      "We never publish a payment address on this website. Your keys stay with you: nobody at Cryspar will ask for them or for a seed phrase, and BitWill never holds them. If someone asks in our name, it is not us.",
    ],
  },
  {
    id: "bitwill",
    title: "BitWill",
    paragraphs: [
      "Bitcoin inheritance is delivered with BitWill, Cryspar’s partner, under BitWill’s own terms. BitWill’s plans are non-custodial: you sign the transactions in advance, on your own device. Wills, directives and trusts are drafted by your own lawyers.",
    ],
  },
  {
    id: "portal",
    title: "The member portal preview",
    paragraphs: [
      "The member portal on this website is a preview. It shows a fictional member and sample figures, not a real person’s records or live readings from a vault.",
      "Anything you change in the preview is saved in your own browser and is not sent to us. Use “Reset the preview” in the portal, or clear this site’s data in your browser, to remove it.",
    ],
  },
  {
    id: "privacy",
    title: "Privacy on this website",
    paragraphs: [
      "This website sets no advertising or analytics cookies and loads no third-party trackers. Its fonts are served from our own domain.",
      "Like every website, ours is delivered by a hosting provider that processes technical request data, such as IP addresses, in its server logs.",
      "If you send a consultation request, the details you enter are delivered to Cryspar through one or more service providers that process them on our behalf, and are used only to reply to you. Please do not include medical details in the form.",
      "The Bitcoin rate on our pricing is read by our server from public price sources. Your browser is not involved.",
    ],
  },
];

export default function DisclosuresPage() {
  return (
    <>
      <PageIntro
        title="Disclosures and privacy"
        lede="What we offer, stated plainly, and what this website does with your information."
        art={
          <div className="lg:w-[22rem] xl:w-[24rem]">
            <PlainSheet play />
          </div>
        }
      >
        <nav aria-labelledby="contents-title" className="max-w-[40rem]">
          <p id="contents-title" className="type-label text-fathom">
            On this page
          </p>
          <ul className="type-small mt-3 flex flex-wrap gap-x-6 gap-y-2 text-abyss">
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="link">
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageIntro>
      <div className="pt-12 pb-24 sm:pt-16">
        <Container>
          <div className="border-b border-abyss/14">
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className="grid scroll-mt-28 gap-x-10 gap-y-4 border-t border-abyss/14 py-10 lg:grid-cols-12 lg:py-14"
              >
                <h2 id={`${section.id}-title`} className="type-h3 lg:col-span-4">
                  {section.title}
                </h2>
                <div className="prose-flow type-body max-w-[40rem] text-abyss/90 lg:col-span-7 lg:col-start-6">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {section.id === "bitwill" ? (
                    <p>
                      <TextLink href="https://bitwill.com" external>
                        Visit bitwill.com
                      </TextLink>
                    </p>
                  ) : null}
                </div>
              </section>
            ))}
          </div>
        </Container>
      </div>
    </>
  );
}
