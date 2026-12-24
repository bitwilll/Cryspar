import { mailto } from "@/lib/input";

/**
 * Cryspar's emails.
 *
 * Every email the site sends is built here, from one layout, so they look and
 * read as one voice: the site's sky above a white sheet, the serif wordmark,
 * one plain message, and the same footer statement as the website's.
 *
 * Email clients are old browsers. The layout is tables with inline styles, a
 * solid colour behind every gradient, system fonts, and no images or scripts,
 * so it holds up in Gmail, Outlook and Apple Mail, in dark mode, and with
 * images switched off. Every email also carries a plain-text version.
 *
 * Nothing here needs a server or a database, so an email can be rendered on
 * its own for a preview.
 */

export type EmailContent = { subject: string; html: string; text: string };

export type RequestDetails = {
  receivedAt: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  interest: string;
  message: string;
};

const SITE = "https://cryspar.com";

/* The site's palette, as fixed values: email cannot read CSS variables. */
const color = {
  sky: "#b5ddf5",
  zenith: "#86c7ee",
  haze: "#d9eefa",
  mist: "#f1f8fd",
  tide: "#1b6a94",
  abyss: "#0b3954",
  fathom: "#3a5b70",
  dawn: "#ffe8b8",
  rule: "#dbe7ef",
};

const serif = "Georgia, 'Iowan Old Style', 'Times New Roman', serif";
const sans = "-apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

/**
 * The status of the procedure, as the first two sentences of the website's
 * footer, word for word. Every email carries it in its footer, with the link
 * to the Disclosures page, and says it nowhere else.
 */
const STATUS =
  "Cryopreservation is an experimental procedure carried out after legal death, not a medical treatment. Revival is not possible with today’s medicine, and no one can promise it.";

/** Visitor text is shown as text, never as markup. */
function escape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** A day and time a person can read, in UTC so it means the same to everyone. */
function readableTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(date)} UTC`;
}

const paragraph = (html: string) =>
  `<p style="margin:0 0 16px;font-family:${sans};font-size:16px;line-height:26px;color:${color.abyss};">${html}</p>`;

const small = (html: string) =>
  `<p style="margin:0 0 12px;font-family:${sans};font-size:13px;line-height:20px;color:${color.fathom};">${html}</p>`;

function button(label: string, href: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;">
  <tr>
    <td bgcolor="${color.tide}" style="border-radius:999px;">
      <a href="${href}" style="display:inline-block;padding:13px 26px;font-family:${sans};font-size:15px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;">${label}</a>
    </td>
  </tr>
</table>`;
}

/** A link on a line of its own, for a second, quieter way on beside a button. */
function textLink(label: string, href: string): string {
  return `<p style="margin:0 0 24px;font-family:${sans};font-size:15px;line-height:22px;"><a href="${href}" style="color:${color.tide};text-decoration:underline;">${label}</a></p>`;
}

/** Label and value rows, ruled like the ledgers on the site. */
function ledger(rows: Array<[string, string]>): string {
  const cells = rows
    .map(
      ([label, value]) => `<tr>
    <td valign="top" width="128" style="padding:11px 16px 11px 0;border-top:1px solid ${color.rule};font-family:${sans};font-size:13px;line-height:20px;color:${color.fathom};">${label}</td>
    <td valign="top" style="padding:11px 0;border-top:1px solid ${color.rule};font-family:${sans};font-size:15px;line-height:22px;color:${color.abyss};word-break:break-word;">${value}</td>
  </tr>`,
    )
    .join("\n");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 24px;border-bottom:1px solid ${color.rule};">
${cells}
</table>`;
}

/** Set apart, with a tide rule: the same shape as a disclosure on the site. */
function aside(html: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;">
  <tr>
    <td style="border-left:2px solid ${color.tide};padding:2px 0 2px 16px;font-family:${sans};font-size:15px;line-height:24px;color:${color.abyss};word-break:break-word;">${html}</td>
  </tr>
</table>`;
}

/**
 * The frame every email shares: sky, wordmark, a horizon with the low sun, a
 * white sheet for the message, and the footer.
 */
function layout({
  preheader,
  heading,
  body,
  footnote,
}: {
  /** The line shown beside the subject in an inbox. */
  preheader: string;
  heading: string;
  body: string;
  /** Why the reader received this. */
  footnote: string;
}): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${heading}</title>
</head>
<body style="margin:0;padding:0;background-color:${color.haze};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${color.haze}" style="background-color:${color.haze};">
  <tr>
    <td align="center" style="padding:28px 12px 40px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">

        <tr>
          <td bgcolor="${color.sky}" style="background-color:${color.sky};background-image:linear-gradient(180deg,${color.zenith} 0%,${color.sky} 55%,${color.haze} 100%);border-radius:20px 20px 0 0;padding:30px 36px 0;">
            <a href="${SITE}" style="font-family:${serif};font-size:24px;line-height:30px;color:${color.abyss};text-decoration:none;letter-spacing:0.2px;">Cryspar</a>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:22px;">
              <tr>
                <td style="font-size:0;line-height:0;">&nbsp;</td>
                <td width="64" valign="bottom" style="font-size:0;line-height:0;">
                  <div style="width:64px;height:32px;background-color:${color.dawn};border-radius:32px 32px 0 0;">&nbsp;</div>
                </td>
                <td width="56" style="font-size:0;line-height:0;">&nbsp;</td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td bgcolor="${color.tide}" height="2" style="background-color:${color.tide};font-size:0;line-height:0;height:2px;">&nbsp;</td>
        </tr>

        <tr>
          <td bgcolor="#ffffff" style="background-color:#ffffff;padding:36px 36px 14px;">
            <h1 style="margin:0 0 20px;font-family:${serif};font-weight:400;font-size:28px;line-height:35px;color:${color.abyss};">${heading}</h1>
            ${body}
          </td>
        </tr>

        <tr>
          <td bgcolor="${color.mist}" style="background-color:${color.mist};border-radius:0 0 20px 20px;padding:22px 36px 26px;border-top:1px solid ${color.rule};">
            ${small(footnote)}
            ${small(STATUS)}
            <p style="margin:0;font-family:${sans};font-size:13px;line-height:20px;color:${color.fathom};"><a href="${SITE}" style="color:${color.tide};text-decoration:underline;">cryspar.com</a><br><a href="${SITE}/disclosures" style="color:${color.tide};text-decoration:underline;">Disclosures and privacy</a></p>
          </td>
        </tr>

      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}

const FOOTER_TEXT = [STATUS, SITE, `Disclosures and privacy: ${SITE}/disclosures`].join("\n");

/* ───────────── The emails ───────────── */

/**
 * To Cryspar: a visitor has asked for a consultation. Replying answers the
 * visitor. Everything the visitor typed is escaped and visibly set apart, so
 * it cannot pass for part of the template.
 */
export function requestNotification(request: RequestDetails): EmailContent {
  const received = readableTime(request.receivedAt);
  const lines = request.message.split(/\r\n|[\r\n\u0085\u2028\u2029]/);

  const rows: Array<[string, string]> = [
    ["Name", escape(request.name)],
    [
      "Email",
      `<a href="${escape(mailto(request.email))}" style="color:${color.tide};text-decoration:underline;">${escape(request.email)}</a>`,
    ],
  ];
  if (request.phone) rows.push(["Phone", escape(request.phone)]);
  if (request.country) rows.push(["Country", escape(request.country)]);
  rows.push(["Membership", escape(request.interest)], ["Received", received]);

  const html = layout({
    preheader: `${request.name} asked for a private consultation.`.replace(/[<>&"']/g, ""),
    heading: "A new consultation request",
    body: [
      paragraph("Someone has asked for a private consultation through the website."),
      ledger(rows),
      request.message
        ? small("Their message, exactly as typed:") + aside(lines.map(escape).join("<br>"))
        : paragraph("They did not include a message."),
      button("Reply to them", escape(mailto(request.email))),
      small(
        `Replying to this email also goes to ${escape(request.email)}. Check the recipient before you send: the name and address above were typed by the visitor and have not been verified.`,
      ),
    ].join("\n"),
    footnote:
      "You are receiving this because this inbox is set to receive consultation requests from cryspar.com.",
  });

  const text = [
    "A new consultation request",
    "",
    "Someone has asked for a private consultation through the website.",
    "Everything below was typed by a visitor. Neither the name nor the email address has been verified.",
    "",
    `Name: ${request.name}`,
    `Email: ${request.email}`,
    request.phone ? `Phone: ${request.phone}` : null,
    request.country ? `Country: ${request.country}` : null,
    `Membership: ${request.interest}`,
    `Received: ${received}`,
    "",
    request.message
      ? `Their message, exactly as typed:\n${lines.map((row) => `> ${row}`).join("\n")}`
      : "They did not include a message.",
    "",
    `Replying to this email should address your reply to ${request.email}. Check the recipient before you send.`,
    "",
    "--",
    FOOTER_TEXT,
  ]
    .filter((part) => part !== null)
    .join("\n");

  return { subject: `Consultation request from ${request.name}`, html, text };
}

/**
 * To the visitor: we have your request. It contains nothing the visitor
 * typed, so the form cannot be used to send someone else a message under
 * Cryspar's name.
 */
export function requestAcknowledgement(): EmailContent {
  const html = layout({
    preheader: "We have your request. A person will reply to arrange a private conversation.",
    heading: "We have your request",
    body: [
      paragraph(
        "Thank you for asking. Your request for a private consultation has reached us, and a person will reply to this address to arrange a time that suits you.",
      ),
      ledger([
        ["What happens next", "We write back to arrange one private conversation."],
        ["Who can join", "Your physician, your lawyer and your family are all welcome."],
        ["What it costs", "Nothing. There is no obligation, and nothing to sign."],
      ]),
      paragraph(
        "Bring every question you have. Whatever you decide, you will decide it with the full picture.",
      ),
      button("Read why hope is reasonable", `${SITE}/hope`),
      textLink("How preservation works", `${SITE}/science`),
      small(
        "We will never ask you for payment details, private keys or a seed phrase by email. If a message claiming to be from Cryspar does, do not act on it; reply here and tell us.",
      ),
    ].join("\n"),
    footnote:
      "You are receiving this because this address was entered in the consultation form on cryspar.com. If that was not you, reply to tell us, and we will not write again.",
  });

  const text = [
    "We have your request",
    "",
    "Thank you for asking. Your request for a private consultation has reached us, and a person will reply to this address to arrange a time that suits you.",
    "",
    "What happens next: we write back to arrange one private conversation.",
    "Who can join: your physician, your lawyer and your family are all welcome.",
    "What it costs: nothing. There is no obligation, and nothing to sign.",
    "",
    "Bring every question you have. Whatever you decide, you will decide it with the full picture.",
    "",
    `Why hope is reasonable: ${SITE}/hope`,
    `How preservation works: ${SITE}/science`,
    "",
    "We will never ask you for payment details, private keys or a seed phrase by email. If a message claiming to be from Cryspar does, do not act on it; reply here and tell us.",
    "",
    "You are receiving this because this address was entered in the consultation form on cryspar.com. If that was not you, reply to tell us, and we will not write again.",
    "",
    "--",
    FOOTER_TEXT,
  ].join("\n");

  return { subject: "We have your request for a consultation", html, text };
}

/**
 * To the team: a member wrote in the portal. It carries the member's
 * reference and a link, never the message or the name, because email is not
 * where a private conversation belongs.
 */
export function memberMessageNotice(memberId: string, reference: string): EmailContent {
  const link = `${SITE}/admin/members/${encodeURIComponent(memberId)}`;
  const html = layout({
    preheader: `Member ${reference} is waiting for a reply.`,
    heading: "A member has written to you",
    body: [
      paragraph(
        `Member ${escape(reference)} sent a message in the member portal. The message itself stays there, so that it stays private.`,
      ),
      button("Read and reply", link),
    ].join("\n"),
    footnote:
      "You are receiving this because this inbox is set to receive consultation requests from cryspar.com, and a notice when a member writes.",
  });
  const text = [
    "A member has written to you",
    "",
    `Member ${reference} sent a message in the member portal. The message itself stays there, so that it stays private.`,
    "",
    `Read and reply: ${link}`,
    "",
    "--",
    FOOTER_TEXT,
  ].join("\n");
  return { subject: `New message from member ${reference}`, html, text };
}

/**
 * To a member: the team has written, first or in reply. It says nothing of
 * what was written, and names nobody, because the address was typed by whoever
 * opened the account and has not been verified.
 */
export function replyNotice(): EmailContent {
  const link = `${SITE}/portal/messages`;
  const footnote =
    "You are receiving this because this address is the one kept with an account at cryspar.com. If you have no account with us, someone may have typed your address by mistake, and you can ignore this email.";
  const html = layout({
    preheader: "A new message is waiting for you in your portal.",
    heading: "We have written to you",
    body: [
      paragraph(
        "There is a new message for you in your portal. It stays there, so that what we talk about stays between us.",
      ),
      button("Read the message", link),
      small(
        "We will never ask for your recovery code, payment details, private keys or a seed phrase by email. If a message claiming to be from Cryspar does, do not act on it. Tell us in your portal.",
      ),
    ].join("\n"),
    footnote,
  });
  const text = [
    "We have written to you",
    "",
    "There is a new message for you in your portal. It stays there, so that what we talk about stays between us.",
    "",
    `Read the message: ${link}`,
    "",
    "We will never ask for your recovery code, payment details, private keys or a seed phrase by email. If a message claiming to be from Cryspar does, do not act on it. Tell us in your portal.",
    "",
    footnote,
    "",
    "--",
    FOOTER_TEXT,
  ].join("\n");
  return { subject: "A message from Cryspar is waiting in your portal", html, text };
}
