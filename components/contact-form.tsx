"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { site } from "@/lib/site";

type Status = "idle" | "submitting" | "success" | "error";

const initialForm = {
  name: "",
  email: "",
  message: "",
  company: "",
};

export default function ContactForm() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const onChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus("error");
      setError("Please fill in your name, email and message.");
      return;
    }

    setStatus("submitting");
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setStatus("error");
        setError(data.error || "Could not send your message. Try again.");
        return;
      }

      setStatus("success");
      setForm(initialForm);
    } catch {
      setStatus("error");
      setError("Could not send your message. Try again or email me directly.");
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <div className="form-row">
        <div className="form-field">
          <label className="form-label" htmlFor="contact-name">
            Name
          </label>
          <input
            className="form-input"
            id="contact-name"
            name="name"
            type="text"
            placeholder="Your name"
            autoComplete="name"
            value={form.name}
            onChange={onChange}
            disabled={status === "submitting"}
            required
          />
        </div>
        <div className="form-field">
          <label className="form-label" htmlFor="contact-email">
            Email
          </label>
          <input
            className="form-input"
            id="contact-email"
            name="email"
            type="email"
            inputMode="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={form.email}
            onChange={onChange}
            disabled={status === "submitting"}
            required
          />
        </div>
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="contact-message">
          Message
        </label>
        <textarea
          className="form-textarea"
          id="contact-message"
          name="message"
          placeholder="Tell me what you are building, or what you need help with."
          rows={6}
          value={form.message}
          onChange={onChange}
          disabled={status === "submitting"}
          required
        />
      </div>

      <div className="form-honeypot" aria-hidden="true">
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.company}
          onChange={onChange}
        />
      </div>

      <div className="form-actions">
        <button
          className="form-submit"
          type="submit"
          disabled={status === "submitting"}
        >
          {status === "submitting" ? "Sending..." : "Send message"}
          <ArrowRight aria-hidden="true" size={16} />
        </button>
        <a className="form-direct" href={site.contactHref}>
          Or email me directly
        </a>
      </div>

      <div className="form-status-slot" aria-live="polite">
        {status === "success" ? (
          <p className="form-status form-success" role="status">
            Message sent. A receipt is on its way to your inbox.
          </p>
        ) : null}
        {status === "error" && error ? (
          <p className="form-status form-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </form>
  );
}
