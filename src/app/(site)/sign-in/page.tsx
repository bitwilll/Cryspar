import { pageMetadata } from "@/lib/site";
import { PortalWindow } from "@/components/art/pages/PortalWindow";
import { Reveal } from "@/components/art/Reveal";
import { ButtonLink, Container, TextLink } from "@/components/ui";

export const metadata = pageMetadata({
  title: "Member sign-in",
  description:
    "Sign-in for Cryspar members, and a preview of the member portal.",
  path: "/sign-in",
});

export default function SignInPage() {
  return (
    <div className="pt-[calc(var(--header-h)+4.5rem)] pb-28 sm:pt-[calc(var(--header-h)+6.5rem)]">
      <Container>
        <div className="grid items-center gap-x-10 gap-y-14 lg:grid-cols-12">
          <div className="max-w-[40rem] lg:col-span-7">
            <h1 className="type-h1 text-abyss">Member sign-in</h1>
            <p className="type-lede mt-7 text-abyss/90">
              Member accounts are created during onboarding, and sign-in is not open on this
              website yet. Until it is, you can walk through the whole portal with sample data.
            </p>

            <div className="glass mt-12 rounded-[1.25rem] p-8 sm:p-10">
              <h2 className="type-h3">Open the portal preview</h2>
              <p className="type-body mt-3 text-fathom">
                A sample member’s readiness, vault, legacy plan, documents and letters. Anything
                you change is saved only in this browser, and nothing is sent to us.
              </p>
              <ButtonLink href="/dashboard" className="mt-7">
                Open the portal preview
              </ButtonLink>
            </div>

            <p className="type-body mt-10 text-fathom">
              Not a member?{" "}
              <TextLink href="/consultation">Request a private consultation</TextLink>.
            </p>
          </div>
          {/* Beside the text the plate is on screen when the page opens; under it, it waits to be seen. */}
          <div className="hidden lg:col-span-5 lg:block">
            <PortalWindow play />
          </div>
          <Reveal className="max-w-[20rem] sm:max-w-[24rem] lg:hidden">
            <PortalWindow />
          </Reveal>
        </div>
      </Container>
    </div>
  );
}
