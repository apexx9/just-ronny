const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";
const BREVO_CONTACTS_ENDPOINT = "https://api.brevo.com/v3/contacts";

export interface BrevoMessage {
  to: { email: string; name?: string }[];
  subject: string;
  htmlContent: string;
  textContent: string;
  replyTo?: { email: string; name?: string };
}

export interface BrevoResult {
  ok: boolean;
  status: number;
  detail?: string;
}

export async function sendBrevo(message: BrevoMessage): Promise<BrevoResult> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    return { ok: false, status: 500, detail: "BREVO_API_KEY missing" };
  }

  const fromEmail = process.env.BREVO_FROM_EMAIL;
  const fromName = process.env.BREVO_FROM_NAME || "Aaron";
  if (!fromEmail) {
    return { ok: false, status: 500, detail: "BREVO_FROM_EMAIL missing" };
  }

  try {
    const response = await fetch(BREVO_ENDPOINT, {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { email: fromEmail, name: fromName },
        to: message.to,
        ...(message.replyTo ? { replyTo: message.replyTo } : {}),
        subject: message.subject,
        htmlContent: message.htmlContent,
        textContent: message.textContent,
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      message?: string;
    };

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        detail: data.message || `Brevo ${response.status}`,
      };
    }

    return { ok: true, status: response.status };
  } catch (error) {
    return {
      ok: false,
      status: 502,
      detail: error instanceof Error ? error.message : "network error",
    };
  }
}

export async function addBrevoSubscriber(email: string): Promise<BrevoResult> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    return { ok: false, status: 500, detail: "BREVO_API_KEY missing" };
  }

  const listId = process.env.BREVO_LIST_ID;
  if (!listId) {
    return { ok: false, status: 500, detail: "BREVO_LIST_ID missing" };
  }

  try {
    const response = await fetch(BREVO_CONTACTS_ENDPOINT, {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        email,
        listIds: [Number(listId)],
        updateEnabled: true,
      }),
    });

    if (response.ok) {
      return { ok: true, status: response.status };
    }

    const data = (await response.json().catch(() => ({}))) as {
      message?: string;
      code?: string;
    };

    if (data.code === "duplicate_parameter") {
      return { ok: true, status: response.status };
    }

    return {
      ok: false,
      status: response.status,
      detail: data.message || `Brevo ${response.status}`,
    };
  } catch (error) {
    return {
      ok: false,
      status: 502,
      detail: error instanceof Error ? error.message : "network error",
    };
  }
}
