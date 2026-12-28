"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  KeyRound,
  Plus,
  Send,
  Trash2,
  Webhook,
  Ban,
} from "lucide-react";
import { UpgradeLockBanner } from "@/components/UpgradeLockBanner";

const ALL_EVENTS = [
  "document.sent",
  "document.viewed",
  "document.signed",
  "document.completed",
  "document.declined",
  "document.recalled",
] as const;

interface ApiKeyItem {
  id: string;
  label: string;
  keyPrefix: string;
  scopes: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

interface WebhookItem {
  id: string;
  label: string;
  url: string;
  events: string[];
  isActive: boolean;
  lastStatus: number | null;
  lastDeliveryAt: string | null;
  createdAt: string;
}

export default function DeveloperIntegrationsPanel({
  canUseApi,
}: {
  canUseApi: boolean;
}) {
  const [keys, setKeys] = useState<ApiKeyItem[]>([]);
  const [endpoints, setEndpoints] = useState<WebhookItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [newKeyLabel, setNewKeyLabel] = useState("");
  const [creatingKey, setCreatingKey] = useState(false);
  const [revealedKey, setRevealedKey] = useState<string | null>(null);

  const [newHookLabel, setNewHookLabel] = useState("");
  const [newHookUrl, setNewHookUrl] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>([...ALL_EVENTS]);
  const [creatingHook, setCreatingHook] = useState(false);
  const [revealedSecret, setRevealedSecret] = useState<string | null>(null);

  const [testingId, setTestingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    try {
      const [kRes, wRes] = await Promise.all([
        fetch("/api/integrations/api-keys", { cache: "no-store" }),
        fetch("/api/integrations/webhooks", { cache: "no-store" }),
      ]);
      if (kRes.ok) {
        const kd = await kRes.json();
        setKeys(kd.keys || []);
      }
      if (wRes.ok) {
        const wd = await wRes.json();
        setEndpoints(wd.endpoints || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function copyText(text: string, id: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  async function createKey(e: React.FormEvent) {
    e.preventDefault();
    if (!newKeyLabel.trim()) return;
    setCreatingKey(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/integrations/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: newKeyLabel.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || data.error || "Could not create API key." });
        return;
      }
      setRevealedKey(data.rawKey);
      setNewKeyLabel("");
      setKeys((prev) => [data.key, ...prev]);
      setFeedback({ type: "ok", text: "API key created. Copy it now — it will only be shown once." });
    } catch {
      setFeedback({ type: "error", text: "Network error creating API key." });
    } finally {
      setCreatingKey(false);
    }
  }

  async function revokeKey(id: string) {
    if (!confirm("Revoke this API key? External integrations using it will stop working.")) return;
    const res = await fetch(`/api/integrations/api-keys?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setKeys((prev) =>
        prev.map((k) => (k.id === id ? { ...k, revokedAt: new Date().toISOString() } : k))
      );
      setFeedback({ type: "ok", text: "API key revoked." });
    }
  }

  function toggleEvent(ev: string) {
    setSelectedEvents((prev) =>
      prev.includes(ev) ? prev.filter((item) => item !== ev) : [...prev, ev]
    );
  }

  async function createWebhook(e: React.FormEvent) {
    e.preventDefault();
    if (!newHookUrl.trim()) return;
    setCreatingHook(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/integrations/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: newHookLabel.trim(),
          url: newHookUrl.trim(),
          events: selectedEvents,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.message || data.error || "Could not add webhook." });
        return;
      }
      setRevealedSecret(data.secret);
      setNewHookLabel("");
      setNewHookUrl("");
      setEndpoints((prev) => [data.endpoint, ...prev]);
      setFeedback({ type: "ok", text: "Webhook endpoint added. Save the signing secret shown below." });
    } catch {
      setFeedback({ type: "error", text: "Network error adding webhook." });
    } finally {
      setCreatingHook(false);
    }
  }

  async function deleteWebhook(id: string) {
    if (!confirm("Delete this webhook endpoint?")) return;
    const res = await fetch(`/api/integrations/webhooks?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setEndpoints((prev) => prev.filter((ep) => ep.id !== id));
      setFeedback({ type: "ok", text: "Webhook endpoint removed." });
    }
  }

  async function sendTestPing(id: string) {
    setTestingId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/integrations/webhooks/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setFeedback({ type: "ok", text: `Test webhook delivered (HTTP ${data.status}).` });
        setEndpoints((prev) =>
          prev.map((ep) =>
            ep.id === id
              ? { ...ep, lastStatus: data.status, lastDeliveryAt: new Date().toISOString() }
              : ep
          )
        );
      } else {
        setFeedback({
          type: "error",
          text: data.error || "Webhook test failed.",
        });
      }
    } catch {
      setFeedback({ type: "error", text: "Network error sending test webhook." });
    } finally {
      setTestingId(null);
    }
  }

  const curlSnippet = `curl -X POST https://sign.standardroofs.in/api/requests \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "Sales Order #SO-1042",
    "category": "CONTRACT_AGREEMENT",
    "signers": [
      { "name": "Ravi Kumar", "email": "ravi@client.in", "phone": "+919876543210", "role": "Client" }
    ]
  }'`;

  return (
    <section className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#2563EB]">
            <Code2 size={18} />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900">Developer &amp; ERP Integrations</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Connect SR-Books ERP, Zoho CRM, n8n, or Zapier using scoped API keys and HMAC-SHA256 signed webhooks.
            </p>
          </div>
        </div>
      </div>

      {!canUseApi && (
        <UpgradeLockBanner
          compact
          featureName="REST API Keys & Outbound Webhooks"
          requiredPlanName="Business"
          description="Your 14-day full-access trial has ended. Upgrade to Business or higher to generate API keys and fire signed webhooks."
        />
      )}

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* API Keys */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <KeyRound size={15} className="text-[#2563EB]" />
          Workspace API Keys
        </div>

        {revealedKey && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 space-y-2">
            <p className="font-bold">Copy your new API key now — it will not be shown again.</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 truncate rounded-lg border border-amber-200 bg-white px-3 py-2 font-mono text-[11px]">
                {revealedKey}
              </code>
              <button
                type="button"
                onClick={() => copyText(revealedKey, "new-key")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                {copiedId === "new-key" ? <Check size={13} /> : <Copy size={13} />}
                {copiedId === "new-key" ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        )}

        <form onSubmit={createKey} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={newKeyLabel}
            onChange={(e) => setNewKeyLabel(e.target.value)}
            placeholder="Key label (e.g. SR-Books ERP Production)"
            disabled={!canUseApi || creatingKey}
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB] focus:bg-white disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!canUseApi || creatingKey || !newKeyLabel.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
          >
            <Plus size={14} />
            Generate API Key
          </button>
        </form>

        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {loading ? (
            <p className="p-3.5 text-xs text-slate-400">Loading keys…</p>
          ) : keys.length === 0 ? (
            <p className="p-3.5 text-xs text-slate-500">No API keys created yet.</p>
          ) : (
            keys.map((k) => (
              <div key={k.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 text-xs">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{k.label}</span>
                    {k.revokedAt ? (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                        Revoked
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                    {k.keyPrefix} · {k.scopes}
                  </p>
                </div>
                {!k.revokedAt && (
                  <button
                    type="button"
                    onClick={() => revokeKey(k.id)}
                    className="inline-flex items-center gap-1 self-start sm:self-center rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Ban size={12} />
                    Revoke
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Outbound Webhooks */}
      <div className="space-y-3 border-t border-slate-100 pt-5">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Webhook size={15} className="text-[#2563EB]" />
          Outbound Webhooks (HMAC-SHA256)
        </div>

        {revealedSecret && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-xs text-slate-900 space-y-2">
            <p className="font-bold">
              Signing secret for <code className="font-mono">x-standard-signature</code> header:
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 truncate rounded-lg border border-blue-200 bg-white px-3 py-2 font-mono text-[11px]">
                {revealedSecret}
              </code>
              <button
                type="button"
                onClick={() => copyText(revealedSecret, "new-secret")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                {copiedId === "new-secret" ? <Check size={13} /> : <Copy size={13} />}
                {copiedId === "new-secret" ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        )}

        <form onSubmit={createWebhook} className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={newHookLabel}
              onChange={(e) => setNewHookLabel(e.target.value)}
              placeholder="Endpoint name (e.g. Zoho / n8n / ERP)"
              disabled={!canUseApi || creatingHook}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB] disabled:opacity-60"
            />
            <input
              type="url"
              value={newHookUrl}
              onChange={(e) => setNewHookUrl(e.target.value)}
              placeholder="https://erp.yourcompany.in/webhooks/esign"
              required
              disabled={!canUseApi || creatingHook}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-[#2563EB] disabled:opacity-60"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ALL_EVENTS.map((ev) => {
              const active = selectedEvents.includes(ev);
              return (
                <button
                  key={ev}
                  type="button"
                  disabled={!canUseApi}
                  onClick={() => toggleEvent(ev)}
                  className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${
                    active
                      ? "border-[#2563EB] bg-blue-50 text-[#2563EB]"
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  {ev}
                </button>
              );
            })}
          </div>
          <button
            type="submit"
            disabled={!canUseApi || creatingHook || !newHookUrl.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Plus size={14} />
            Add Webhook Endpoint
          </button>
        </form>

        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {loading ? (
            <p className="p-3.5 text-xs text-slate-400">Loading webhooks…</p>
          ) : endpoints.length === 0 ? (
            <p className="p-3.5 text-xs text-slate-500">No webhook endpoints configured yet.</p>
          ) : (
            endpoints.map((ep) => (
              <div key={ep.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 text-xs">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{ep.label || "Webhook"}</span>
                    {ep.lastStatus !== null && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          ep.lastStatus >= 200 && ep.lastStatus < 300
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        Last HTTP {ep.lastStatus}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500">{ep.url}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={!canUseApi || testingId === ep.id}
                    onClick={() => sendTestPing(ep.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-[#2563EB] hover:bg-blue-100 disabled:opacity-50"
                  >
                    <Send size={12} />
                    {testingId === ep.id ? "Sending…" : "Send Test Webhook"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteWebhook(ep.id)}
                    className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                    title="Delete webhook"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Quick cURL example */}
      <div className="space-y-2 border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800">Quick Start: Create Signature Request (cURL)</span>
          <button
            type="button"
            onClick={() => copyText(curlSnippet, "curl")}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            {copiedId === "curl" ? <Check size={12} /> : <Copy size={12} />}
            {copiedId === "curl" ? "Copied" : "Copy cURL"}
          </button>
        </div>
        <pre className="overflow-x-auto rounded-xl bg-slate-950 p-3.5 text-[11px] leading-relaxed text-slate-200">
          <code>{curlSnippet}</code>
        </pre>
      </div>
    </section>
  );
}
