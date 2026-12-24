import { ButtonLink } from "@/components/ui";
import { site } from "@/content/site";
import { Door, Lede, mainStyles, Title, WayLink } from "./parts";

/**
 * In place of any page at the door while this deployment has no accounts.
 * Whoever came to begin a plan is offered the conversation first; everyone
 * else, the portal they were looking for.
 */
export function AccountsClosed({ beginning = false }: { beginning?: boolean }) {
  const [first, second] = beginning
    ? [site.consultation, site.portal]
    : [site.portal, site.consultation];
  return (
    <Door>
      <Title>
        {beginning ? "Your plan can begin with a conversation." : "Accounts are not open yet."}
      </Title>
      <Lede>
        {beginning
          ? "Accounts are not open yet, and you do not need one to talk with us. The sample portal shows what yours will hold."
          : "You can already walk through the whole portal with a sample member, or talk with us in private. Neither needs an account."}
      </Lede>
      <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
        <ButtonLink href={first.href} className={mainStyles}>
          {first.label}
        </ButtonLink>
        <WayLink href={second.href}>{second.label}</WayLink>
      </div>
    </Door>
  );
}
