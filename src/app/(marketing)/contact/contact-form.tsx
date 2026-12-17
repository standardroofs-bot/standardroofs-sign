"use client";
import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setState("sending"); setError("");
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Your inquiry could not be sent.");
      form.reset(); setState("sent");
    } catch (e) { setError(e instanceof Error ? e.message : "Your inquiry could not be sent."); setState("error"); }
  }
  if (state === "sent") return <div className="contact-success"><CheckCircle2 size={31}/><h2>Thanks for reaching out.</h2><p>Your inquiry has been received. Our team will follow up shortly.</p><button className="quiet-link" onClick={() => setState("idle")}>Send another inquiry</button></div>;
  return <form className="contact-form" onSubmit={submit}><h2>Contact &amp; enterprise inquiry</h2>{state === "error" && <div className="form-error" role="alert">{error}</div>}<div className="form-row"><label>Your name<input name="name" required maxLength={120} autoComplete="name"/></label><label>Work email<input name="email" type="email" required maxLength={254} autoComplete="email"/></label></div><div className="form-row"><label>Company<input name="company" maxLength={160} autoComplete="organization"/></label><label>Phone<input name="phone" type="tel" maxLength={32} autoComplete="tel"/></label></div><label>What can we help with?<select name="topic" defaultValue="Enterprise inquiry"><option>Enterprise inquiry</option><option>Product demo</option><option>Pricing and document credits</option><option>Product question</option><option>Security and compliance</option><option>Other</option></select></label><label>Tell us about your workflow<textarea name="message" required rows={5} minLength={10} maxLength={4000}/></label><button className="button button-primary" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send inquiry"}<ArrowRight size={16}/></button><p className="form-privacy">By sending this form, you agree that we may contact you about your inquiry.</p></form>;
}
