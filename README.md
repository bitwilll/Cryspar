# Cryspar

The website for Cryspar: cryopreservation after legal death, and protection for what members leave behind. Legacy planning is delivered with [BitWill](https://bitwill.com).

Production: **https://cryspar.com** (Vercel project `cryspar`, deployed from the `main` branch of this repository).

## What is here

| Route | What it is |
| --- | --- |
| `/` | Home: the horizon, the evidence ledger, the cooling descent, memberships, legacy, portal preview |
| `/science` | Vitrification, the four stages in full, the evidence and its sources, open problems, glossary |
| `/research` | The gene-editing research programme: four questions, the state of the field, limits, principles, sources |
| `/membership` | The three memberships, comparison, payment in dollars or Bitcoin, joining steps, questions |
| `/legacy` | Wills, directives, Bitcoin inheritance with BitWill, and the revival reserve |
| `/consultation` | The consultation request form |
| `/dashboard` | The member portal **preview**: a sample member, saved only in the visitor's browser |
| `/sign-in` | Explains that member sign-in is not open yet and links to the preview |
| `/disclosures` | What is and is not promised, payment safety, privacy |

## Stack

Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4. No database, no analytics, no cookies. Fonts (Spectral, Albert Sans) are self-hosted through `next/font`.

```bash
npm install
npm run dev
```

`AGENTS.md` matters: this Next.js version differs from older ones, and its guides ship in `node_modules/next/dist/docs/`.

## Editing the words

All copy lives in `src/content/` as typed objects, one file per subject. `types.ts` documents every field and its word limit; the layouts are built around those limits. Pages import from `@/content` (`index.ts`), which keeps numbers and their units on one line.

- `site.ts`: navigation, hero, section headings, the standing disclosure
- `science.ts`: preservation science and its sources
- `research.ts`: the gene-editing research programme and its sources
- `membership.ts`: memberships, **prices**, payment, joining steps, questions
- `legacy.ts`: legacy planning and the BitWill partnership

House rules, also at the top of `types.ts`: never state or imply that revival will happen; no invented facts about Cryspar; every scientific or legal claim needs a real, linked source.

## Configuration

Set these in the Vercel project (Settings → Environment Variables), then redeploy.

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | An API key from [Resend](https://resend.com), used to email each consultation request. A key with "Sending access" only is enough. Store it as a secret. |
| `CONSULTATION_EMAIL_TO` | The inbox that receives consultation requests. Several addresses can be separated with commas. |
| `CONSULTATION_EMAIL_FROM` | Optional. The sender, for example `Cryspar website <website@cryspar.com>`. Needs the domain verified in Resend. Use an address that is not one of the `CONSULTATION_EMAIL_TO` inboxes or an alias of them: Gmail ignores Reply-To on mail that appears to come from your own address, so a reply would go back to you instead of the visitor. Defaults to Resend's test sender, which can only deliver to the Resend account's own address. |
| `CONSULTATION_WEBHOOK_URL` | Optional. Also posts each request as JSON to this address (a CRM, an automation tool, a chat channel webhook). |
| `NEXT_PUBLIC_SITE_URL` | Optional. Overrides the canonical site address. Defaults to the Vercel production domain. |

**The consultation form is shown disabled, and tells visitors nothing can be sent, until a channel is configured:** either `RESEND_API_KEY` with `CONSULTATION_EMAIL_TO`, or `CONSULTATION_WEBHOOK_URL`. With both set, a request goes to both, and it counts as sent if either channel accepts it. A malformed key or webhook address counts as not set. Nothing is stored by the site, and what a visitor types is never written to a log.

Emails are designed in `src/lib/email.ts`: one shared layout (the site's sky, wordmark and footer) with a plain-text version of each. Cryspar's inbox receives the request with the visitor's address as Reply-To, so a reply goes to the address they typed; that address and the name are not verified. When `CONSULTATION_EMAIL_FROM` is set (a verified domain), the visitor is also sent an acknowledgement. It contains nothing the visitor typed, so the form cannot be used to send someone a message under Cryspar's name. The webhook body is `{ type, receivedAt, name, email, phone, country, interest, message, text }`, where `text` is a readable one-message summary.

**Resend accepting an email is not proof it arrived.** After deploying, send a test request and confirm it reaches the inbox. A later bounce (a mistyped, full or deleted mailbox) shows only in Resend's Emails view, not on the site, so check it from time to time or set a bounce notification in Resend. Setting `CONSULTATION_WEBHOOK_URL` as well gives a second, independent channel.

**Rate limit.** The endpoint has no rate limit in code. Each accepted request sends one email, which counts against the Resend plan's quota (100 a day on the free plan). Add a Vercel Firewall rule (Firewall → Custom rules) for requests where the path equals `/api/consultation` and the method is `POST`, with the Rate Limit action, for example 5 requests per 10 minutes per IP. Without it a script can use the quota up, and the form then tells visitors their request was not sent. The route itself only accepts same-origin JSON posts, which stops other websites from submitting through their visitors' browsers.

Search engines are only allowed on a real domain: on `localhost` and `*.vercel.app` every page is marked `noindex`. Security headers (no framing, no sniffing, a restrictive permissions policy) are set in `next.config.ts`.

## Known limits

- **The member portal is a preview.** There is no sign-in and no backend. It shows a fictional member with sample figures.
- **No payments are taken on the site.** Prices are indicative; the Bitcoin equivalent is read by the server from a public price feed and cached for about an hour. No payment address is ever published.
- **What each membership includes is a proposal.** The inclusions in `membership.ts` (named care director, private vault bay, family liaison and so on) and the two upper prices need the founder's confirmation.
- `/disclosures` is a plain-language statement, not a substitute for a privacy notice and terms reviewed by counsel.
