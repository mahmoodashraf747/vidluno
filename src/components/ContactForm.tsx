"use client";

import { useState } from "react";
import type { Dict } from "@/lib/i18n";
import { site } from "@/lib/site";

export function ContactForm({ dict }: { dict: Dict }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);

  const ready = site.contactEmail.length > 0;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    const subject = encodeURIComponent(`VIDLUNO — message from ${name || "a visitor"}`);
    const body = encodeURIComponent(`${message}\n\n— ${name}${email ? ` (${email})` : ""}`);
    window.location.href = `mailto:${site.contactEmail}?subject=${subject}&body=${body}`;
    setOpened(true);
  }

  return (
    <form onSubmit={submit} className="glass" style={{ padding: 22, display: "grid", gap: 14, maxWidth: 640 }}>
      <div style={{ display: "grid", gap: 8 }}>
        <label htmlFor="c-name" style={{ fontSize: 13.5, color: "var(--muted)" }}>
          {dict.pages.contact.name}
        </label>
        <input
          id="c-name"
          className="urlbar"
          style={{ padding: "12px 14px", borderRadius: 14, background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)", outline: "none" }}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
        />
      </div>
      <div style={{ display: "grid", gap: 8 }}>
        <label htmlFor="c-email" style={{ fontSize: 13.5, color: "var(--muted)" }}>
          {dict.pages.contact.email}
        </label>
        <input
          id="c-email"
          type="email"
          dir="ltr"
          style={{ padding: "12px 14px", borderRadius: 14, background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)", outline: "none" }}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
      </div>
      <div style={{ display: "grid", gap: 8 }}>
        <label htmlFor="c-message" style={{ fontSize: 13.5, color: "var(--muted)" }}>
          {dict.pages.contact.message}
        </label>
        <textarea
          id="c-message"
          required
          rows={5}
          style={{ padding: "12px 14px", borderRadius: 14, background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)", outline: "none", resize: "vertical", font: "inherit" }}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <button type="submit" className="btn btn-primary" disabled={!ready || !message.trim()}>
        {dict.pages.contact.send}
      </button>
      <p style={{ fontSize: 13, margin: 0 }}>{ready ? dict.pages.contact.note : dict.pages.contact.pending}</p>
      {opened && <p style={{ fontSize: 13, margin: 0, color: "var(--violet)" }}>{dict.pages.contact.opened}</p>}
    </form>
  );
}
