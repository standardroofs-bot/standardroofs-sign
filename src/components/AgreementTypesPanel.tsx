"use client";

import { useEffect, useState } from "react";
import { FileText, Plus, Trash2, Check, X, Pencil } from "lucide-react";

interface AgreementTypeItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  isDefault: boolean;
  isActive: boolean;
}

export default function AgreementTypesPanel() {
  const [types, setTypes] = useState<AgreementTypeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/agreement-types", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setTypes(d.types || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function createType(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setMsg(null);
    const res = await fetch("/api/agreement-types", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName.trim(), description: newDesc.trim() }),
    });
    const d = await res.json();
    if (!res.ok) {
      setMsg({ ok: false, text: d.error || "Could not create agreement type." });
      return;
    }
    setNewName("");
    setNewDesc("");
    setTypes((prev) => [...prev, d.type]);
    setMsg({ ok: true, text: `Added "${d.type.name}".` });
  }

  async function saveEdit(id: string) {
    const res = await fetch("/api/agreement-types", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name: editName.trim(), description: editDesc.trim() }),
    });
    if (res.ok) {
      const d = await res.json();
      setTypes((prev) => prev.map((t) => (t.id === id ? d.type : t)));
      setEditingId(null);
      setMsg({ ok: true, text: "Agreement type updated." });
    }
  }

  async function toggleActive(item: AgreementTypeItem) {
    const res = await fetch("/api/agreement-types", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, isActive: !item.isActive }),
    });
    if (res.ok) {
      const d = await res.json();
      setTypes((prev) => prev.map((t) => (t.id === item.id ? d.type : t)));
    }
  }

  async function deleteType(item: AgreementTypeItem) {
    if (!confirm(`Delete agreement type "${item.name}"?`)) return;
    const res = await fetch(`/api/agreement-types?id=${encodeURIComponent(item.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setTypes((prev) => prev.filter((t) => t.id !== item.id));
    }
  }

  return (
    <section className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
      <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#2563EB]">
          <FileText size={18} />
        </span>
        <div>
          <h2 className="text-base font-bold text-slate-900">Custom Agreement Types</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add, rename, or deactivate agreement categories for your workspace templates and requests.
          </p>
        </div>
      </div>

      {msg && (
        <div
          className={`rounded-xl border px-3.5 py-2 text-xs font-medium ${
            msg.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {msg.text}
        </div>
      )}

      <form onSubmit={createType} className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New type name (e.g. Franchise Agreement)"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#2563EB] focus:bg-white"
        />
        <input
          type="text"
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          placeholder="Short description (optional)"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#2563EB] focus:bg-white"
        />
        <button
          type="submit"
          disabled={!newName.trim()}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
        >
          <Plus size={14} /> Add Agreement Type
        </button>
      </form>

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {loading ? (
          <p className="p-3.5 text-xs text-slate-400">Loading agreement types…</p>
        ) : (
          types.map((t) => (
            <div key={t.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 text-xs">
              {editingId === t.id ? (
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs"
                  />
                  <input
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="flex-1 min-w-[160px] rounded-lg border border-slate-300 px-2.5 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void saveEdit(t.id)}
                    className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                  >
                    <Check size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600"
                  >
                    <X size={13} />
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{t.name}</span>
                      {t.isDefault && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                          Default
                        </span>
                      )}
                      {!t.isActive && (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          Inactive
                        </span>
                      )}
                    </div>
                    {t.description && <p className="mt-0.5 text-[11px] text-slate-500">{t.description}</p>}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void toggleActive(t)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      {t.isActive ? "Deactivate" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(t.id);
                        setEditName(t.name);
                        setEditDesc(t.description);
                      }}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                      title="Edit"
                    >
                      <Pencil size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteType(t)}
                      className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                      title="Delete"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
