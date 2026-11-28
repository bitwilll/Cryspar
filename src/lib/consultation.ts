/**
 * Where consultation requests are delivered. Server only: these values come
 * from environment variables and must never reach the browser.
 *
 * Two channels are supported and either is enough to switch the form on:
 * - Email, sent through Resend (RESEND_API_KEY and CONSULTATION_EMAIL_TO).
 * - A webhook (CONSULTATION_WEBHOOK_URL): any endpoint that accepts a JSON POST.
 *
 * A malformed key or address counts as not set, so the form shows as switched
 * off instead of accepting requests that can never be delivered.
 */

/** Resend's shared test sender. It can only deliver to the account's own address. */
const TEST_SENDER = "Cryspar website <onboarding@resend.dev>";

export type EmailChannel = {
  apiKey: string;
  to: string[];
  from: string;
  /**
   * True when a sender of our own is set (CONSULTATION_EMAIL_FROM), which
   * means a verified domain. Only then can mail reach a visitor, so only then
   * is the visitor sent an acknowledgement.
   */
  ownSender: boolean;
};

export type ConsultationChannels = {
  email: EmailChannel | null;
  webhook: string | null;
};

function setting(name: string): string {
  return (process.env[name] ?? "").trim();
}

/**
 * Printable characters with no spaces or line breaks. Anything else (a key
 * that wrapped when pasted, say) would make the request fail with an error
 * that quotes the key, so it is treated as not set.
 */
function apiKeySetting(): string {
  const value = setting("RESEND_API_KEY");
  return /^[\x21-\x7e]+$/.test(value) ? value : "";
}

/** An absolute http(s) address with no embedded sign-in. Anything else is treated as not set. */
function webhookSetting(): string | null {
  const value = setting("CONSULTATION_WEBHOOK_URL");
  if (!value || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  return url.href;
}

export function consultationChannels(): ConsultationChannels {
  const apiKey = apiKeySetting();
  const to = setting("CONSULTATION_EMAIL_TO")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);

  const sender = setting("CONSULTATION_EMAIL_FROM");

  return {
    email:
      apiKey && to.length > 0
        ? { apiKey, to, from: sender || TEST_SENDER, ownSender: sender !== "" }
        : null,
    webhook: webhookSetting(),
  };
}

/** True when at least one channel is configured, so the form may be shown enabled. */
export function consultationEnabled(): boolean {
  const { email, webhook } = consultationChannels();
  return email !== null || webhook !== null;
}
