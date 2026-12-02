import { sendBrevo } from "@/lib/brevo";
import { ownerNotificationEmail, visitorAutoReplyEmail } from "@/lib/email";

/* Reuse an in-memory cooldown per IP so a single visitor can't hammer the
   inbox. Reset on cold start — good enough for a portfolio contact form. */
const lastSent = new Map<string, number>();
const COOLDOWN_MS = 30_000;

function isHoneypotTripped(body: Record<string, unknown>): boolean {
  return Boolean(body.company || body.website || body.url);
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 20_000) {
    return Response.json(
      { ok: false, error: "That message is too large." },
      { status: 413 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { ok: false, error: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || !email || !message) {
    return Response.json(
      { ok: false, error: "Please fill in name, email and message." },
      { status: 400 },
    );
  }

  if (name.length > 200 || email.length > 320 || message.length > 5000) {
    return Response.json(
      { ok: false, error: "One of the fields is too long." },
      { status: 400 },
    );
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json(
      { ok: false, error: "That email address doesn't look right." },
      { status: 400 },
    );
  }

  /* Pretend success for bots so they don't learn anything. */
  if (isHoneypotTripped(body)) {
    return Response.json({ ok: true });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const previous = lastSent.get(ip);
  if (previous && now - previous < COOLDOWN_MS) {
    return Response.json(
      { ok: false, error: "You just sent a message — give it a moment." },
      { status: 429 },
    );
  }

  const toEmail = process.env.BREVO_TO_EMAIL;
  if (!toEmail) {
    return Response.json(
      { ok: false, error: "Server misconfiguration." },
      { status: 500 },
    );
  }

  const payload = { name, email, message };
  const notification = ownerNotificationEmail(payload);
  const autoReply = visitorAutoReplyEmail(payload);

  const [notifyResult, replyResult] = await Promise.all([
    sendBrevo({
      to: [{ email: toEmail, name: "Aaron Nartey" }],
      subject: notification.subject,
      htmlContent: notification.html,
      textContent: notification.text,
      replyTo: { email, name },
    }),
    sendBrevo({
      to: [{ email, name }],
      subject: autoReply.subject,
      htmlContent: autoReply.html,
      textContent: autoReply.text,
    }),
  ]);

  /* Only record the cooldown once the owner notification actually went out —
     a visitor should be able to retry if the first attempt failed. */
  if (notifyResult.ok) lastSent.set(ip, now);

  if (!notifyResult.ok) {
    console.error("Contact: owner notification failed", notifyResult.detail);
    return Response.json(
      {
        ok: false,
        error: "Couldn't send your message. Please email me directly.",
      },
      { status: 502 },
    );
  }

  if (!replyResult.ok) {
    /* Non-fatal: the message reached the inbox, so report success. */
    console.error("Contact: auto-reply failed", replyResult.detail);
  }

  return Response.json({ ok: true });
}
