"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState, type FormEvent } from "react";
import { site } from "@/lib/content";
import { Signature } from "./signature";

type Field = "name" | "email" | "message";
type Status = "idle" | "sending" | "sent" | "failed";

const EASE = [0.2, 0.8, 0.2, 1] as const;
const MAX = 5000;

/* Checked when a field is left or on send, never on every key. */
function check(field: Field, value: string): string {
  const v = value.trim();
  if (field === "name") return v ? "" : "Add your name, so I know who I'm writing back to.";
  if (field === "email") {
    if (!v) return "Add an email address, so I can reply.";
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "That email address is missing something.";
  }
  if (!v) return "Write a few words first.";
  return v.length > MAX ? `Keep it under ${MAX.toLocaleString()} characters.` : "";
}

/* The form reads like a short letter: "Hi Aaron, I'm ___, you can reach
   me at ___", then the message. Each blank still has a real label for
   screen readers, and errors sit right under the letter. */
export function ContactForm() {
  const [values, setValues] = useState({ name: "", email: "", message: "", company: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [failure, setFailure] = useState("");
  const [sent, setSent] = useState({ name: "", email: "" });
  const area = useRef<HTMLTextAreaElement>(null);

  const set = (f: keyof typeof values, v: string) => {
    setValues((s) => ({ ...s, [f]: v }));
    if (f !== "company" && errors[f]) setErrors((e) => ({ ...e, [f]: check(f, v) }));
  };
  const blur = (f: Field) => values[f] && setErrors((e) => ({ ...e, [f]: check(f, values[f]) }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    const next = {
      name: check("name", values.name),
      email: check("email", values.email),
      message: check("message", values.message),
    };
    setErrors(next);
    const first = (Object.keys(next) as Field[]).find((k) => next[k]);
    if (first) {
      document.getElementById(`c-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    setFailure("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "");
      setSent({ name: values.name.trim().split(" ")[0], email: values.email.trim() });
      setValues({ name: "", email: "", message: "", company: "" });
      setStatus("sent");
    } catch (err) {
      setFailure((err instanceof Error && err.message) || "The message didn't go through.");
      setStatus("failed");
    }
  }

  const errorList = (Object.keys(errors) as Field[]).filter((k) => errors[k]);
  const count = values.message.length;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === "sent" ? (
        <motion.div
          key="sent"
          className="letter letter-sent"
          role="status"
          initial={{ opacity: 0, y: 16, rotate: -0.6 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <p className="letter-hi">Thanks, {sent.name}.</p>
          <p>
            Your message is on its way. I&apos;ll reply to <b>{sent.email}</b>, usually within a
            few days, and a copy is waiting in your inbox.
          </p>
          <Signature className="letter-sig" />
          <button type="button" className="letter-again" onClick={() => setStatus("idle")}>
            Write another
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          className="letter"
          noValidate
          onSubmit={submit}
          exit={{ opacity: 0, y: -14, rotate: 0.4, transition: { duration: 0.3, ease: EASE } }}
        >
          <p className="letter-hi">Hi Aaron,</p>

          <p className="letter-line">
            <span>I&apos;m</span>{" "}
            <label className="sr-only" htmlFor="c-name">
              Your name
            </label>
            <input
              id="c-name"
              name="name"
              autoComplete="name"
              placeholder="your name"
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              onBlur={() => blur("name")}
              aria-invalid={Boolean(errors.name)}
              aria-describedby="c-errors"
              className={`blank ${errors.name ? "is-bad" : ""}`}
            />
            <span>, and you can reach me at</span>{" "}
            <label className="sr-only" htmlFor="c-email">
              Your email
            </label>
            <input
              id="c-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@email.com"
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
              onBlur={() => blur("email")}
              aria-invalid={Boolean(errors.email)}
              aria-describedby="c-errors"
              className={`blank blank-wide ${errors.email ? "is-bad" : ""}`}
            />
            <span>.</span>
          </p>

          <label className="sr-only" htmlFor="c-message">
            Your message
          </label>
          <textarea
            id="c-message"
            ref={area}
            name="message"
            rows={6}
            placeholder="What would you like to talk about?"
            value={values.message}
            onChange={(e) => set("message", e.target.value)}
            onBlur={() => blur("message")}
            aria-invalid={Boolean(errors.message)}
            aria-describedby="c-errors"
            className={`letter-body ${errors.message ? "is-bad" : ""}`}
          />

          {/* Hidden from people; bots fill it in and get ignored. */}
          <input
            className="hp"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            name="company"
            value={values.company}
            onChange={(e) => set("company", e.target.value)}
          />

          <div id="c-errors" aria-live="polite">
            <AnimatePresence initial={false}>
              {errorList.map((k) => (
                <motion.p
                  key={k}
                  className="letter-err"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: EASE }}
                >
                  {errors[k]}
                </motion.p>
              ))}
            </AnimatePresence>
          </div>

          <div className="letter-foot">
            <span className={`letter-count ${count > MAX ? "is-bad" : ""}`}>
              {count > 0 ? `${count.toLocaleString()} / ${MAX.toLocaleString()}` : "Plain text is fine."}
            </span>
            <button type="submit" className="letter-send" disabled={status === "sending"}>
              <span>{status === "sending" ? "Sending" : "Send"}</span>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2 8h11M9 4l4 4-4 4" />
              </svg>
            </button>
          </div>

          {status === "failed" && (
            <p className="letter-fail" role="alert">
              {failure} Please email me at <a href={`mailto:${site.email}`}>{site.email}</a> instead.
            </p>
          )}
        </motion.form>
      )}
    </AnimatePresence>
  );
}
