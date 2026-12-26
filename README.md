# Cryspar

The website, member portal and admin portal for Cryspar: cryopreservation after legal death, and protection for what members leave behind. Legacy planning is delivered with [BitWill](https://bitwill.com).

Production: **https://cryspar.com** (Vercel project `cryspar`, deployed from the `main` branch of this repository).

## What is here

| Route | What it is |
| --- | --- |
| `/` | Home |
| `/hope`, `/how-it-works`, `/science`, `/research` | Why hope is reasonable, the procedure in order, the physics and its evidence, gene editing and repair |
| `/membership`, `/the-choice`, `/legacy`, `/families`, `/questions`, `/about` | The memberships, help deciding, the estate plan, the family's side, every question, Cryspar |
| `/consultation` | The consultation request form |
| `/disclosures` | What is and is not promised, payment safety, privacy |
| `/sign-up`, `/sign-in`, `/recover`, `/confirm` | Accounts, with a passkey and no password |
| `/welcome` | Onboarding: a first plan, begun in a few minutes |
| `/portal` | The member portal: plan, people, legacy draft, letters, documents, messages, account |
| `/tour` | The same portal with an invented member, for anyone; it saves nothing |
| `/admin` | The admin portal, for Cryspar's team only |
| `/invite/…` | Accepting an invitation to the team |

## Stack

Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4, Postgres, passkeys through [SimpleWebAuthn](https://simplewebauthn.dev). No analytics. Fonts (Spectral, Albert Sans) are self-hosted through `next/font`.

```bash
npm install
npm run dev
```

That is all development needs: without a `DATABASE_URL` the site uses an embedded Postgres kept in `.data/`. `AGENTS.md` matters: this Next.js version differs from older ones, and its guides ship in `node_modules/next/dist/docs/`.

```bash
npm test          # accounts, passkeys, sessions, privacy, against a real (embedded) Postgres
npm run typecheck
npm run lint
npm run seed      # invented sample accounts; stop the dev server first
```

## Accounts

### Opening them on the live site

Accounts are **closed until the site is deployed with a database and with `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`**. Until then the sign-in and sign-up pages say so, links that would lead there lead to the tour, and the database is left alone.

The database exists since December 25, 2026 and is connected to the Vercel project, so the key is the switch: **the first production deployment after it is set opens accounts**, whatever else it is for. Settle two things before that: a plan for the database that does not stop, with 7 days of history (see "The database"), and the two facts only the owner can supply (see "Known limits"). Then, in this order:

1. Add `ADMIN_SETUP_CODE` (`openssl rand -base64 24`) and `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` (`openssl rand -base64 32`) to the project, for Production.
2. Deploy. The build makes the tables.
3. Create your own account at `/sign-up`, save the recovery code, then open `/admin/setup` and enter the setup code. This works once, while there is no owner.
4. Remove `ADMIN_SETUP_CODE` again. Invite the rest of the team from `/admin/team`.

### The database

`cryspar-db` is a Postgres server at [Neon](https://neon.com), in Virginia like the site's functions, made and billed through Vercel (Storage). The site reads `DATABASE_URL`; the other settings that came with it are not used.

- **For Production only.** A preview that is connected to it would work on members' data and change their tables.
- **Its plan decides how far back you can go.** Neon's plans differ in how much history they keep, and in whether the database stops when a monthly allowance is used up. Before members rely on it, choose one that does not stop (in Vercel: Storage → `cryspar-db` → Settings → Change Configuration), then set the history to 7 days (in Neon's console: Settings → Postgres → History window).
- **Being allowed to read a table is not enough to see its rows.** Row level security is on for each of them and no policy lets anyone in, so Neon's Data API, which answers over the web, has nothing to show. The site does not use it: switch it off (in Neon's console: Data API → Settings → Disable). The site's own role owns the tables and is not held back. Neither is a role made in Neon's console, so make none there. Any migration that adds a table has to do the same (`schema.ts`, migration 3), and a test finds the one that does not.

### How it works

- **Passkeys only.** `src/server/core/passkeys.ts` keeps the public half of each passkey. A single recovery code, shown once and stored as a hash, lets someone who lost every device add a new one.
- **Every action checks for itself.** Server Actions in `src/server/actions/` are public addresses, so each begins with `asVisitor`, `asMember` or `asTeam` (`run.ts`), and a test fails if one does not. The id used in queries always comes from the session. `src/proxy.ts` only saves a redirect; it protects nothing.
- **Roles.** `member`, `admin`, `owner`. Changes that could lock someone out ask for the passkey again. There is always an owner.
- **Letters are private from the team.** No admin query selects a letter's title or words; the admin portal shows only how many there are. They are stored as text, so whoever runs the database could read them: never describe them as encrypted.
- **Leaving.** A member can download everything and close the account; closing deletes it all and blanks what the team's log said about them.
- **Members' own words** reach the public site only when a member wrote them, agreed to the exact statement in `VOICE_CONSENT`, and the team published them. The team cannot add or edit a quote. Quotes recorded by hand, with written consent, go in `src/content/voices.ts`. Never publish invented testimonials.
- **Changing the tables.** Add a migration at the end of `src/server/core/schema.ts`. Never edit one that has shipped.

## Editing the words

All public copy lives in `src/content/` as typed objects, one file per subject. `types.ts` documents the fields and the house rules; `index.ts` keeps numbers and their units on one line. What the portal asks and offers is in `src/lib/account/model.ts`.

House rules, also at the top of `types.ts`: never state or imply that revival will happen; no invented facts about Cryspar; every scientific or legal claim needs a real, linked source.

## Artwork

- **Glass** (`src/components/art/glass/`): the figure, the stages of the procedure, the family, the objects. They are rendered with Blender from the scenes in `art/`, by code, so any of them can be made again: `/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P art/<scene>.py -- …` (each file's first lines say what it takes).
- **Living water** (`src/components/art/sea/`): one sheet of water drawn with WebGL, with a still picture where that is missing. It stops off screen, in a hidden tab, with reduced motion and with the site's own pause button.
- **Living cell** (`src/components/art/cell/`): SpudCell going through one life cycle, on `/science/spudcell`. `round.ts` says where everything is at each moment, `glass.ts` draws it with WebGL. Without WebGL or scripts, on a machine too slow for it, and on paper, four still pictures of the same drawing stand in.

## Configuration

Set these in the Vercel project (Settings → Environment Variables), then redeploy. `.env.example` lists them for development.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | The Postgres connection string. A connected Vercel store sets it. Without it, accounts are closed. |
| `ADMIN_SETUP_CODE` | Lets the first owner open the admin portal, once: a long random value of at least 16 characters. Remove it afterwards. |
| `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` | 32 random bytes in base64. Accounts stay closed on the live site until it is set (step 1 above); never change it afterwards. Without it Next.js makes a new one now and then (after two weeks at the latest, and whenever a deployment is built without the build cache), and a page that was open during that deployment can no longer save: it asks for a reload. |
| `RESEND_API_KEY` | An API key from [Resend](https://resend.com), used to email each consultation request. A key with "Sending access" only is enough. Store it as a secret. |
| `CONSULTATION_EMAIL_TO` | The inbox that receives consultation requests, and a notice when a member writes. Several addresses can be separated with commas. |
| `CONSULTATION_EMAIL_FROM` | Optional. The sender, for example `Cryspar website <website@cryspar.com>`. Needs the domain verified in Resend. Use an address that is not one of the `CONSULTATION_EMAIL_TO` inboxes or an alias of them: Gmail ignores Reply-To on mail that appears to come from your own address. Defaults to Resend's test sender, which can only deliver to the Resend account's own address. |
| `CONSULTATION_WEBHOOK_URL` | Optional. Also posts each request as JSON to this address (a CRM, an automation tool, a chat channel webhook). |
| `NEXT_PUBLIC_SITE_URL` | Optional. Overrides the site's address, which on Vercel is `https://cryspar.com` (`src/lib/site.ts`). Passkeys belong to this domain: changing it later makes existing ones unusable. |

**Consultation requests** go to every channel that is configured, and into the admin portal once accounts are open. With none of these, the form is shown disabled and tells visitors nothing can be sent. What a visitor types is never written to a log.

Emails are designed in `src/lib/email.ts`: one shared layout with a plain-text version of each. The request reaches Cryspar with the visitor's address as Reply-To; that address and the name are not verified. Only when `CONSULTATION_EMAIL_FROM` is set is a member told by email that the team has written to them, and the visitor sent an acknowledgement, which contains nothing they typed. An inbox gets at most one acknowledgement a day; they are counted in the database, so none is sent before accounts are open. The webhook body is `{ type, receivedAt, name, email, phone, country, interest, message, text }`.

**Resend accepting an email is not proof it arrived.** A later bounce shows only in Resend's Emails view, so check it from time to time.

**Rate limits** are counted in the database (`src/server/core/limits.ts`), so there are none until accounts are open. Until then, add a Vercel Firewall rule for `POST /api/consultation`, for example 5 requests per 10 minutes per IP.

Search engines are only allowed on a real domain: on `localhost` and `*.vercel.app` every page is marked `noindex`. Security headers are set in `next.config.ts`.

## Known limits

- **No payments are taken on the site.** Prices are indicative; the Bitcoin equivalent is read by the server from a public price feed and cached for about an hour. No payment address is ever published.
- **Documents are a register, not a store.** The portal says where each document stands and who holds the original. No files are uploaded.
- **What each membership includes is a proposal.** The inclusions in `membership.ts` and the two upper prices need the founder's confirmation.
- **Two facts are missing from the pages**, because only the owner can supply them: who is behind Cryspar (legal name, country, an address for questions and for requests about personal data), and whether a membership's price is paid once or recurs. Settle both before accounts open.
- **Email addresses are not verified** when someone signs up. Do not treat a message in the portal as proof of who wrote it.
- `/disclosures` is a plain-language statement, not a substitute for a privacy notice and terms reviewed by a lawyer.
