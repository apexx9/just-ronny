import { addBrevoSubscriber, sendBrevo } from "@/lib/brevo";
import { newsletterConfirmationEmail } from "@/lib/email";

const lastSent = new Map<string, number>();
const COOLDOWN_MS = 15_000;

function isHoneypotTripped(body: Record<string, unknown>): boolean {
  return Boolean(body.company || body.website || body.url);
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 10_000) {
    return Response.json(
      { ok: false, error: "That request is too large." },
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

  const email = typeof body.email === "string" ? body.email.trim() : "";

  if (!email) {
    return Response.json(
      { ok: false, error: "Enter an email address first." },
      { status: 400 },
    );
  }

  if (email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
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
      { ok: false, error: "Give it a moment before trying again." },
      { status: 429 },
    );
  }

  const subscribed = await addBrevoSubscriber(email);
  if (!subscribed.ok) {
    console.error("Subscribe: contact creation failed", subscribed.detail);
    return Response.json(
      {
        ok: false,
        error:
          "The newsletter isn't accepting signups right now. Please email me directly.",
      },
      { status: 502 },
    );
  }

  const confirmation = newsletterConfirmationEmail(email);
  const sent = await sendBrevo({
    to: [{ email }],
    subject: confirmation.subject,
    htmlContent: confirmation.html,
    textContent: confirmation.text,
    replyTo: {
      email: process.env.BREVO_TO_EMAIL || process.env.BREVO_FROM_EMAIL || "",
    },
  });

  if (!sent.ok) {
    console.error("Subscribe: confirmation email failed", sent.detail);
  }

  lastSent.set(ip, now);
  return Response.json({ ok: true });
}
