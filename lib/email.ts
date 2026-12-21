/* Contact-form emails, set like the site: a soft grey ground, a white
   letter, DM Sans where the mail app allows it, the A mark at the top, the
   signature at the bottom and the yellow footer band.

   Email clients are hostile, so everything that matters is inline-styled and
   table-based. Images are hosted on the site (public/email, public/signature);
   clients that block images still get a readable letter. Each email also
   ships a plain-text version. */

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://aaronirl.tech").replace(/\/$/, "");
const SITE_HOST = (() => {
  try {
    return new URL(SITE_URL).host.replace(/^www\./, "");
  } catch {
    return "aaronirl.tech";
  }
})();

const OWNER_NAME = "Aaron Nartey";
const OWNER_FIRST = "Aaron";
const OWNER_EMAIL = "aaronnartey001@gmail.com";

/* The site's own colours (app/globals.css). */
const C = {
  ground: "#ebebeb",
  card: "#ffffff",
  ink: "#1c1c1c",
  ink2: "#3b3b3b",
  mute: "#858585",
  line: "#e4e4e4",
  soft: "#f3f3f3",
  yellow: "#f2cd47",
};

const FONT = "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

/* ── Helpers ─────────────────────────────────────────── */

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const clean = (value: string) => value.replace(/\s+/g, " ").trim();
const firstName = (name: string) => clean(name).split(" ")[0] || "there";

function paragraphs(message: string, color: string): string {
  return message
    .trim()
    .split(/\n{2,}/)
    .map(
      (p) =>
        `<p style="margin:0 0 14px;font:15px/1.65 ${FONT};color:${color};">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`,
    )
    .join("");
}

function when(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Accra",
  }).format(date);
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
    <td style="border-radius:99px;background:${C.ink};">
      <a href="${href}" style="display:inline-block;padding:11px 20px;border-radius:99px;font:500 14px/1 ${FONT};color:#ffffff;text-decoration:none;">${label}</a>
    </td></tr></table>`;
}

function link(href: string, label: string): string {
  return `<a href="${href}" style="color:${C.ink};text-decoration:underline;text-decoration-style:dotted;text-underline-offset:3px;">${label}</a>`;
}

/* The page around every email. */
function shell(preheader: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(preheader)}</title>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&display=swap" rel="stylesheet">
<style>
  @media (max-width:600px){ .pad{padding:28px 22px !important} .wrap{padding:12px !important} }
  a{color:${C.ink}}
</style>
</head>
<body style="margin:0;padding:0;background:${C.ground};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.ground};">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.ground};">
  <tr><td class="wrap" align="center" style="padding:40px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
      <tr><td style="padding:0 4px 18px;">
        <img src="${SITE_URL}/email/mark.png" width="26" height="26" alt="${OWNER_NAME}" style="display:block;border:0;">
      </td></tr>
      <tr><td class="pad" style="background:${C.card};border-radius:6px;padding:40px 40px 36px;">
        ${body}
      </td></tr>
      <tr><td style="padding:12px 0 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.yellow};border-radius:16px;">
          <tr><td style="padding:22px 26px;font:400 20px/1.15 ${FONT};letter-spacing:-0.4px;color:${C.ink};">
            Sensors, robots and things that fly.
            <div style="margin-top:14px;font:400 12px/1.6 ${FONT};letter-spacing:0;color:${C.ink};">
              <a href="${SITE_URL}/work" style="color:${C.ink};text-decoration:none;">Work</a>&nbsp;&nbsp;&nbsp;
              <a href="${SITE_URL}/blog" style="color:${C.ink};text-decoration:none;">Writing</a>&nbsp;&nbsp;&nbsp;
              <a href="${SITE_URL}" style="color:${C.ink};text-decoration:none;">${SITE_HOST}</a>
            </div>
          </td></tr>
        </table>
      </td></tr>
      <tr><td align="center" style="padding:18px 0 0;font:12px/1.5 ${FONT};color:${C.mute};">
        ${OWNER_NAME}, Accra, Ghana
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

/* ── To Aaron, when someone writes ───────────────────── */

export function ownerNotificationEmail(payload: ContactPayload, receivedAt = new Date()): RenderedEmail {
  const name = clean(payload.name);
  const email = payload.email.trim();
  const message = payload.message.trim();
  const words = message.split(/\s+/).filter(Boolean).length;
  const replyHref = escapeHtml(
    `mailto:${email}?subject=${encodeURIComponent(`Re: your message on ${SITE_HOST}`)}`,
  );

  const body = `
    <p style="margin:0 0 6px;font:13px/1.5 ${FONT};color:${C.mute};">New message from ${SITE_HOST}</p>
    <h1 style="margin:0 0 4px;font:400 28px/1.15 ${FONT};letter-spacing:-0.6px;color:${C.ink};">${escapeHtml(name)}</h1>
    <p style="margin:0 0 28px;font:14px/1.5 ${FONT};color:${C.mute};">${link(`mailto:${escapeHtml(email)}`, escapeHtml(email))}</p>
    <div style="border-left:2px solid ${C.yellow};padding:2px 0 2px 18px;margin:0 0 28px;">
      ${paragraphs(message, C.ink2)}
    </div>
    ${button(replyHref, `Reply to ${escapeHtml(firstName(name))}`)}
    <p style="margin:26px 0 0;padding-top:16px;border-top:1px solid ${C.line};font:12px/1.6 ${FONT};color:${C.mute};">
      ${when(receivedAt)} in Accra &nbsp;&nbsp; ${words} ${words === 1 ? "word" : "words"} &nbsp;&nbsp; Replying goes straight to ${escapeHtml(email)}.
    </p>`;

  const text = [
    `New message from ${SITE_HOST}`,
    "",
    `${name} <${email}>`,
    "",
    message,
    "",
    `Received ${when(receivedAt)} (Accra). Reply to ${email}.`,
  ].join("\n");

  return {
    subject: `${name} wrote to you on ${SITE_HOST}`,
    html: shell(`${name}: ${message.slice(0, 90)}`, body),
    text,
  };
}

/* ── To the person who wrote ─────────────────────────── */

export function visitorAutoReplyEmail(payload: ContactPayload, receivedAt = new Date()): RenderedEmail {
  const name = clean(payload.name);
  const first = firstName(name);
  const email = payload.email.trim();
  const message = payload.message.trim();
  const echoed = message.length > 700 ? `${message.slice(0, 699).trimEnd()}…` : message;

  const body = `
    <p style="margin:0 0 18px;font:15px/1.65 ${FONT};color:${C.ink};">Hi ${escapeHtml(first)},</p>
    <p style="margin:0 0 14px;font:15px/1.65 ${FONT};color:${C.ink2};">
      Thanks for writing. Your message reached me, and I’ll reply to ${escapeHtml(email)}, usually within a few days.
    </p>
    <p style="margin:0 0 26px;font:15px/1.65 ${FONT};color:${C.ink2};">
      In the meantime, there’s more about what I’m building on ${link(`${SITE_URL}/work`, "the site")}.
    </p>
    <p style="margin:0 0 8px;font:13px/1.5 ${FONT};color:${C.mute};">What you sent, ${when(receivedAt)}</p>
    <div style="background:${C.soft};border-radius:12px;padding:18px 20px 6px;margin:0 0 30px;">
      ${paragraphs(echoed, C.ink2)}
    </div>
    <img src="${SITE_URL}/signature/signature.png" width="120" alt="${OWNER_FIRST}" style="display:block;border:0;width:120px;height:auto;margin:0 0 6px;">
    <p style="margin:0;font:14px/1.5 ${FONT};color:${C.ink};">${OWNER_NAME}</p>
    <p style="margin:0;font:13px/1.5 ${FONT};color:${C.mute};">Mechatronics engineer, ${link(SITE_URL, SITE_HOST)}</p>`;

  const text = [
    `Hi ${first},`,
    "",
    `Thanks for writing. Your message reached me, and I'll reply to ${email}, usually within a few days.`,
    "",
    "What you sent:",
    echoed,
    "",
    OWNER_NAME,
    `${SITE_URL}`,
    "",
    `(Sent from ${SITE_HOST}. Replies to this email reach ${OWNER_EMAIL}.)`,
  ].join("\n");

  return {
    subject: `Thanks, ${first}. Your message reached me`,
    html: shell(`I'll reply to ${email}, usually within a few days.`, body),
    text,
  };
}
