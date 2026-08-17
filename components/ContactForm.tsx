"use client";

import { useState, type FormEvent } from "react";
import type { ContactFormCopy } from "@/lib/types";
import { defaultSiteSettings } from "@/lib/defaultContent";

type Status = "idle" | "sending" | "success" | "error";

const fieldCls =
  "w-full rounded-lg border bg-transparent px-4 py-3 text-sm placeholder:opacity-70 transition-colors";

export function ContactForm({
  variant = "full",
  button = "Send message",
  successMessage = "Got it — I'll be in touch shortly, usually the same day.",
  errorMessage = "Something went wrong sending your message. Call or text (918) 340-2493 instead.",
  formCopy = defaultSiteSettings.chrome.contactForm,
}: {
  /** "full" = olive card (FAQ page); "mini" = light card (home closing strip) */
  variant?: "full" | "mini";
  button?: string;
  successMessage?: string;
  errorMessage?: string;
  formCopy?: ContactFormCopy;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const light = variant === "full";
  const inputCls = light
    ? `${fieldCls} border-cream/30 bg-bone/10 text-bone placeholder:text-cream/70 focus:border-leaf`
    : `${fieldCls} border-olive/25 text-ink placeholder:text-ink/50 focus:border-olive`;
  const prefix = variant === "full" ? "cf" : "cf-mini";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    if ((data.get("company") as string)?.length) return; // honeypot

    const firstName = (data.get("firstName") as string)?.trim();
    const lastName = (data.get("lastName") as string)?.trim();
    const phone = (data.get("phone") as string)?.trim();
    const email = (data.get("email") as string)?.trim();
    const message = (data.get("message") as string)?.trim();
    if (!firstName || !lastName || !phone || !email || !message) {
      setStatus("error");
      return;
    }

    data.set("name", `${firstName} ${lastName}`);

    setStatus("sending");
    try {
      const payload = Object.fromEntries(data) as Record<string, string>;

      // 1. Netlify Forms (static form lives in public/__forms.html)
      const netlify = fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(payload).toString(),
      }).then((r) => r.ok);

      // 2. Serverless email relay (Maileroo)
      const api = fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).then((r) => r.ok);

      const results = await Promise.allSettled([netlify, api]);
      const anyOk = results.some(
        (r) => r.status === "fulfilled" && r.value === true,
      );
      if (anyOk) {
        setStatus("success");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <form
      name="contact"
      method="POST"
      data-netlify="true"
      netlify-honeypot="company"
      onSubmit={onSubmit}
      className="space-y-3"
      noValidate
    >
      <input type="hidden" name="form-name" value="contact" />
      {variant === "mini" && <input type="hidden" name="formVariant" value="mini" />}
      <p className="hidden" aria-hidden="true">
        <label>
          {formCopy.honeypotLabel} <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="sr-only" htmlFor={`${prefix}-first`}>First name</label>
          <input
            id={`${prefix}-first`}
            name="firstName"
            placeholder={formCopy.firstNamePlaceholder}
            required
            autoComplete="given-name"
            className={inputCls}
          />
        </div>
        <div>
          <label className="sr-only" htmlFor={`${prefix}-last`}>Last name</label>
          <input
            id={`${prefix}-last`}
            name="lastName"
            placeholder={formCopy.lastNamePlaceholder}
            required
            autoComplete="family-name"
            className={inputCls}
          />
        </div>
      </div>
      <label className="sr-only" htmlFor={`${prefix}-phone`}>Phone</label>
      <input
        id={`${prefix}-phone`}
        name="phone"
        type="tel"
        placeholder={formCopy.phonePlaceholder}
        required
        autoComplete="tel"
        className={inputCls}
      />
      <label className="sr-only" htmlFor={`${prefix}-email`}>Email</label>
      <input
        id={`${prefix}-email`}
        name="email"
        type="email"
        placeholder={formCopy.emailPlaceholder}
        required
        autoComplete="email"
        className={inputCls}
      />
      <label className="sr-only" htmlFor={`${prefix}-message`}>Message</label>
      <textarea
        id={`${prefix}-message`}
        name="message"
        placeholder={formCopy.messagePlaceholder}
        rows={4}
        required
        className={inputCls}
      />

      <button
        type="submit"
        disabled={status === "sending"}
        className={`group inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[13px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 disabled:opacity-60 sm:w-auto ${
          light ? "bg-leaf text-ink hover:bg-mint" : "bg-olive text-bone hover:bg-ink"
        }`}
      >
        {status === "sending" ? formCopy.sendingLabel : button}
        <span aria-hidden="true" className="transition-transform duration-300 motion-safe:group-hover:translate-x-1">
          →
        </span>
      </button>

      <div aria-live="polite">
        {status === "success" && (
          <p className={`text-sm font-medium ${light ? "text-leaf" : "text-olive"}`}>
            {successMessage}
          </p>
        )}
        {status === "error" && (
          <p className={`text-sm font-medium ${light ? "text-cream" : "text-ink"}`}>
            {errorMessage}
          </p>
        )}
      </div>
    </form>
  );
}
