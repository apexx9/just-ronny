"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";

type Status = "idle" | "submitting" | "success" | "error";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    if (!email.trim()) {
      setStatus("error");
      setMessage("Enter an email address first.");
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error || "Could not sign you up. Try again.");
        return;
      }

      setStatus("success");
      setMessage("You are in. Check your inbox for a confirmation.");
      setEmail("");
      setCompany("");
    } catch {
      setStatus("error");
      setMessage("Could not sign you up. Try again.");
    }
  }

  return (
    <form className="footer-signup-form" onSubmit={onSubmit} noValidate>
      <div className="footer-signup">
        <label className="sr-only" htmlFor="footer-email">
          Email address
        </label>
        <input
          id="footer-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={status === "submitting"}
          required
        />
        <div className="form-honeypot" aria-hidden="true">
          <label htmlFor="footer-company">Company</label>
          <input
            id="footer-company"
            name="company"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          />
        </div>
        <button
          type="submit"
          aria-label="Join the newsletter"
          disabled={status === "submitting"}
        >
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </div>
      <p
        className="footer-signup-status"
        data-status={status}
        aria-live="polite"
      >
        {message ||
          "Notes on software, electronics and the things I am building."}
      </p>
    </form>
  );
}
