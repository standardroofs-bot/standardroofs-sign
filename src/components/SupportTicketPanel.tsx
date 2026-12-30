"use client";

import { useEffect, useState } from "react";
import { LifeBuoy, Send, CheckCircle2, AlertCircle, MessageCircle, Mail, Clock } from "lucide-react";

interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export default function SupportTicketPanel() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("General Support");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  async function loadTickets() {
    setLoading(true);
    try {
      const res = await fetch("/api/support/tickets", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setTickets(data.tickets || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTickets();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, subject, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ ok: false, text: data.error || "Could not submit ticket." });
        return;
      }
      setSubject("");
      setMessage("");
      setFeedback({ ok: true, text: "Support ticket submitted! Our team will respond within 1 business day." });
      await loadTickets();
    } catch {
      setFeedback({ ok: false, text: "Network error submitting ticket." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-slate-700">
        <div className="flex items-center gap-2.5">
          <LifeBuoy className="h-5 w-5 text-blue-600 shrink-0" />
          <div>
            <div className="font-bold text-slate-900">Need quick help?</div>
            <div className="text-slate-600">Mon–Sat, 9:30 AM – 6:30 PM IST · Priority response for Standard &amp; Business plans.</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="https://wa.me/919686475787"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1.5 font-bold text-white hover:bg-emerald-700"
          >
            <MessageCircle size={13} /> WhatsApp
          </a>
          <a
            href="mailto:info@standardesignature.com"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-800 hover:bg-slate-50"
          >
            <Mail size={13} /> Email Support
          </a>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-slate-200 p-5">
        <h3 className="text-sm font-bold text-slate-900">Create a Support Ticket</h3>
        {feedback && (
          <div
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
              feedback.ok
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            {feedback.ok ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
            {feedback.text}
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            >
              <option>General Support</option>
              <option>Billing &amp; GST Invoice</option>
              <option>WhatsApp / Email / SMS Delivery</option>
              <option>API &amp; Webhooks</option>
              <option>Security / Abuse Report</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your issue"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Details</label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe what happened (please do not paste passwords or secrets)..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#1D4ED8] disabled:opacity-50"
        >
          <Send size={13} />
          {busy ? "Submitting…" : "Submit Ticket"}
        </button>
      </form>

      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-slate-900">Your Recent Tickets</h3>
        {loading ? (
          <p className="text-xs text-slate-500">Loading tickets…</p>
        ) : tickets.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-500">
            No support tickets submitted yet.
          </p>
        ) : (
          <div className="space-y-2">
            {tickets.map((t) => (
              <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">{t.subject}</span>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 border border-blue-200">
                    {t.status}
                  </span>
                </div>
                <p className="mt-1 text-slate-600 line-clamp-2">{t.message}</p>
                <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-slate-400">
                  <Clock size={11} />
                  {new Date(t.createdAt).toLocaleString("en-IN")}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
