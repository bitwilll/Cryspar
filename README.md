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
| `CONSULTATION_WEBHOOK_URL` | Where consultation requests are delivered: any endpoint that accepts a JSON `POST`. **Until this is set, the form is shown disabled and tells visitors nothing can be sent.** |
| `NEXT_PUBLIC_SITE_URL` | Optional. Overrides the canonical site address. Defaults to the Vercel production domain. |

The request body sent to the webhook is `{ type, receivedAt, name, email, phone, country, interest, message, text }`, where `text` is a readable one-message summary.

Search engines are only allowed on a real domain: on `localhost` and `*.vercel.app` every page is marked `noindex`. Security headers (no framing, no sniffing, a restrictive permissions policy) are set in `next.config.ts`.

## Known limits

- **The member portal is a preview.** There is no sign-in and no backend. It shows a fictional member with sample figures.
- **No payments are taken on the site.** Prices are indicative; the Bitcoin equivalent is read by the server from a public price feed and cached for about an hour. No payment address is ever published.
- **What each membership includes is a proposal.** The inclusions in `membership.ts` (named care director, private vault bay, family liaison and so on) and the two upper prices need the founder's confirmation.
- `/disclosures` is a plain-language statement, not a substitute for a privacy notice and terms reviewed by counsel.
