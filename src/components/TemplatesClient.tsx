"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Upload,
  FilePlus2,
  Trash2,
  SlidersHorizontal,
  Send,
  Sparkles,
  Loader2,
  Plus,
  Link2,
  Search,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  UserPlus,
  X,
} from "lucide-react";
import { CATEGORY_LABELS, type DocumentCategory } from "@/lib/types";

interface TemplateItem {
  id: string;
  name: string;
  category: string;
  description: string;
  pageCount: number;
  fieldsCount: number;
  requestsCount: number;
  updatedAt: string;
}

type RoleKind =
  | "Needs to sign"
  | "In-person signer"
  | "Signs with witness"
  | "Approver"
  | "Manages recipients";

type DeliveryKind = "Email" | "WhatsApp" | "SMS";

interface RoleDraft {
  id: string;
  label: string;
  roleType: RoleKind;
  delivery: DeliveryKind;
}

const ROLE_OPTIONS: RoleKind[] = [
  "Needs to sign",
  "In-person signer",
  "Signs with witness",
  "Approver",
  "Manages recipients",
];

const DELIVERY_OPTIONS: DeliveryKind[] = ["Email", "WhatsApp", "SMS"];

export default function TemplatesClient({
  initialTemplates,
  initialTab = "templates",
}: {
  initialTemplates: TemplateItem[];
  initialTab?: "templates" | "signforms";
}) {
  const router = useRouter();
  const [templates, setTemplates] = useState<TemplateItem[]>(initialTemplates);
  const [activeTab, setActiveTab] = useState<"templates" | "signforms">(initialTab);
  const [enabledSignForms, setEnabledSignForms] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Builder state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<DocumentCategory>("GENERAL");
  const [file, setFile] = useState<File | null>(null);
  const [sendInOrder, setSendInOrder] = useState(true);
  const [roles, setRoles] = useState<RoleDraft[]>([
    { id: "r1", label: "Signer 1", roleType: "Needs to sign", delivery: "Email" },
  ]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [daysToComplete, setDaysToComplete] = useState(15);
  const [validUntil, setValidUntil] = useState("Forever");
  const [folder, setFolder] = useState("General");
  const [allowComments, setAllowComments] = useState(true);
  const [autoReminders, setAutoReminders] = useState(true);
  const [reminderEveryDays, setReminderEveryDays] = useState(3);
  const [noteToAll, setNoteToAll] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (CATEGORY_LABELS[t.category as DocumentCategory] || t.category).toLowerCase().includes(q)
    );
  }, [templates, search]);

  function addRole(label?: string) {
    setRoles((prev) => [
      ...prev,
      {
        id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        label: label || `Signer ${prev.length + 1}`,
        roleType: "Needs to sign",
        delivery: "Email",
      },
    ]);
  }

  function moveRole(index: number, direction: -1 | 1) {
    setRoles((prev) => {
      const next = [...prev];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function detectCategory(fileName: string) {
    const lower = fileName.toLowerCase();
    if (/policy|attendance|hr|employee|offer|appointment/.test(lower)) {
      setCategory("HR_EMPLOYEE");
    } else if (/drawing|truss|fab|dwg|structural/.test(lower)) {
      setCategory("FABRICATION_DRAWING");
    } else if (/handover|warranty|completion/.test(lower)) {
      setCategory("HANDOVER_CERTIFICATE");
    } else if (/work.?order|subcontract|vendor/.test(lower)) {
      setCategory("WORK_ORDER");
    } else if (/boq|quot|estimate|monier|ceramic|clay|upvc|tile/.test(lower)) {
      setCategory("QUOTATION_BOQ");
    }
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please select or drop a PDF, Word, or Excel file.");
      return;
    }
    setError("");
    setCreating(true);
    try {
      const fd = new FormData();
      fd.append(
        "name",
        name.trim() || file.name.replace(/\.(pdf|docx|doc|xlsx|xls|csv)$/i, "")
      );
      fd.append("category", category);
      fd.append("description", description.trim());
      fd.append("file", file);
      const res = await fetch("/api/templates", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }
      router.push(`/templates/${data.template.id}`);
    } catch {
      setError("Network error uploading template.");
    } finally {
      setCreating(false);
    }
  }

  async function handleCreateSample(
    sampleKind: "quotation" | "fabrication" | "handover",
    cat: DocumentCategory
  ) {
    setError("");
    setCreating(true);
    try {
      const fd = new FormData();
      fd.append("sampleKind", sampleKind);
      fd.append("category", cat);
      const res = await fetch("/api/templates", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to generate sample template.");
        return;
      }
      router.push(`/templates/${data.template.id}`);
    } catch {
      setError("Network error generating sample.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this template permanently?")) return;
    const res = await fetch(`/api/templates/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTemplates((prev) => prev.filter((t) => t.id !== id));
    }
  }

  async function copyShareLink(templateId: string) {
    const url = `${window.location.origin}/send?templateId=${templateId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(templateId);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {activeTab === "signforms" ? "SignForms & Reusable Links" : "Templates"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Create reusable templates with recipient roles, routing order, and field placements.
          </p>
        </div>

        <Link
          href="/templates/create"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] !text-white text-sm font-semibold px-4 py-2.5 shadow-sm shadow-blue-600/20 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Template</span>
        </Link>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 w-fit">
          <button
            type="button"
            onClick={() => setActiveTab("templates")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === "templates"
                ? "bg-[#2563EB] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            All Templates ({templates.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("signforms")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === "signforms"
                ? "bg-[#2563EB] text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            SignForms
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates..."
            className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Collapsible Zoho Sign–Style Create Template Builder */}
      {showCreate && (
        <div className="grid lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleUpload}
            className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 space-y-5 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Upload className="w-4 h-4 text-[#2563EB]" />
                <span>Create Template</span>
              </div>
              <span className="text-[11px] font-medium text-slate-500">
                Step 1 of 2 · Details &amp; Roles
              </span>
            </div>

            {/* Drag-and-drop Upload Zone */}
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const f = e.dataTransfer.files?.[0] || null;
                if (f) {
                  setFile(f);
                  if (!name) setName(f.name.replace(/\.(pdf|docx|doc|xlsx|xls|csv)$/i, ""));
                  detectCategory(f.name);
                }
              }}
              className={`block border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition ${
                dragOver
                  ? "border-[#2563EB] bg-blue-50/70"
                  : "border-slate-300 hover:border-[#2563EB] bg-[#F3F7FF]/50"
              }`}
            >
              <input
                type="file"
                accept=".pdf,.docx,.xlsx,.xls,.csv,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setFile(f);
                  if (f) {
                    if (!name) setName(f.name.replace(/\.(pdf|docx|doc|xlsx|xls|csv)$/i, ""));
                    detectCategory(f.name);
                  }
                }}
                className="hidden"
              />
              <FilePlus2 className="w-7 h-7 text-[#2563EB] mx-auto mb-2" />
              <div className="text-sm font-semibold text-slate-800">
                {file ? file.name : "Drag & drop PDF, Word, or Excel — or click to browse"}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Word &amp; Excel files are automatically converted to PDF for signing
              </div>
            </label>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Template Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Master Services Agreement"
                  className="w-full h-10 px-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Document Type
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as DocumentCategory)}
                  className="w-full h-10 px-3 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#2563EB]"
                >
                  {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description (optional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary for your team when selecting this template"
                className="w-full h-10 px-3 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#2563EB]"
              />
            </div>

            {/* Recipient Roles Section */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Recipient Roles
                </span>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendInOrder}
                      onChange={(e) => setSendInOrder(e.target.checked)}
                      className="rounded border-slate-300 text-[#2563EB]"
                    />
                    Send in order
                  </label>
                  <button
                    type="button"
                    onClick={() => addRole("Me (Sender)")}
                    className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    + Add me
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {roles.map((r, idx) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-white border border-slate-200 rounded-xl p-2"
                  >
                    <div className="flex items-center gap-1 shrink-0">
                      <GripVertical className="w-4 h-4 text-slate-400" />
                      <span className="w-5 h-5 rounded-md bg-blue-50 text-[#2563EB] text-[11px] font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={r.label}
                      onChange={(e) =>
                        setRoles((prev) =>
                          prev.map((item) =>
                            item.id === r.id ? { ...item, label: e.target.value } : item
                          )
                        )
                      }
                      className="flex-1 min-w-[120px] h-9 px-2.5 border border-slate-200 rounded-lg text-xs font-medium"
                      placeholder="Role name"
                    />
                    <select
                      value={r.roleType}
                      onChange={(e) =>
                        setRoles((prev) =>
                          prev.map((item) =>
                            item.id === r.id
                              ? { ...item, roleType: e.target.value as RoleKind }
                              : item
                          )
                        )
                      }
                      className="h-9 px-2 border border-slate-200 rounded-lg text-xs bg-white"
                    >
                      {ROLE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <select
                      value={r.delivery}
                      onChange={(e) =>
                        setRoles((prev) =>
                          prev.map((item) =>
                            item.id === r.id
                              ? { ...item, delivery: e.target.value as DeliveryKind }
                              : item
                          )
                        )
                      }
                      className="h-9 px-2 border border-slate-200 rounded-lg text-xs bg-white"
                    >
                      {DELIVERY_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveRole(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                        title="Move up"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveRole(idx, 1)}
                        disabled={idx === roles.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                        title="Move down"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      {roles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setRoles((prev) => prev.filter((item) => item.id !== r.id))}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Remove role"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => addRole()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Add Recipient Role
              </button>
            </div>

            {/* Collapsible Advanced Settings */}
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="w-full px-4 py-3 bg-slate-50 flex items-center justify-between text-xs font-bold text-slate-800 cursor-pointer"
              >
                <span>Advanced Settings</span>
                {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showAdvanced && (
                <div className="p-4 space-y-3 bg-white border-t border-slate-100 text-xs">
                  <div className="grid sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">
                        Days to complete
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={365}
                        value={daysToComplete}
                        onChange={(e) => setDaysToComplete(Number(e.target.value) || 15)}
                        className="w-full h-9 px-2.5 border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">
                        Agreement valid until
                      </label>
                      <select
                        value={validUntil}
                        onChange={(e) => setValidUntil(e.target.value)}
                        className="w-full h-9 px-2.5 border border-slate-300 rounded-lg bg-white"
                      >
                        <option value="Forever">Forever</option>
                        <option value="30 days">30 days</option>
                        <option value="90 days">90 days</option>
                        <option value="1 year">1 year</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">Folder</label>
                      <input
                        type="text"
                        value={folder}
                        onChange={(e) => setFolder(e.target.value)}
                        className="w-full h-9 px-2.5 border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allowComments}
                        onChange={(e) => setAllowComments(e.target.checked)}
                      />
                      Allow recipient comments
                    </label>
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoReminders}
                        onChange={(e) => setAutoReminders(e.target.checked)}
                      />
                      Automatic reminders every
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={reminderEveryDays}
                        onChange={(e) => setReminderEveryDays(Number(e.target.value) || 3)}
                        className="w-12 h-7 px-1.5 border border-slate-300 rounded text-center"
                      />
                      days
                    </label>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">
                      Note to all recipients
                    </label>
                    <textarea
                      rows={2}
                      value={noteToAll}
                      onChange={(e) => setNoteToAll(e.target.value)}
                      placeholder="Optional message shown in the invitation email or WhatsApp link"
                      className="w-full px-2.5 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer shadow-sm"
              >
                {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                <span>Upload &amp; Place Fields</span>
              </button>
            </div>
          </form>

          {/* Starter Templates */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 shadow-sm h-fit">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
              <span>Quick-Start Starters</span>
            </div>
            <p className="text-xs text-slate-500">
              Generate a ready-made agreement PDF with pre-placed signature boxes.
            </p>
            <div className="space-y-2">
              {[
                { kind: "quotation" as const, cat: "QUOTATION_BOQ" as DocumentCategory, title: "Quotation & Scope Approval", sub: "Commercial proposal & milestones" },
                { kind: "fabrication" as const, cat: "FABRICATION_DRAWING" as DocumentCategory, title: "Technical Drawing Sign-Off", sub: "Specs & engineering tolerances" },
                { kind: "handover" as const, cat: "HANDOVER_CERTIFICATE" as DocumentCategory, title: "Completion & Handover", sub: "Client acceptance & warranty" },
              ].map((s) => (
                <button
                  key={s.kind}
                  type="button"
                  disabled={creating}
                  onClick={() => handleCreateSample(s.kind, s.cat)}
                  className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/40 transition cursor-pointer"
                >
                  <div className="text-xs font-bold text-slate-900">{s.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{s.sub}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Zoho Sign–Style Table View */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Template Name</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Pages / Fields</th>
                <th className="px-4 py-3.5">SignForms / Uses</th>
                <th className="px-4 py-3.5">Last Modified</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">
                    {search.trim()
                      ? "No templates match your search."
                      : <>No templates yet. Click <strong>Create Template</strong> to upload a PDF or build from scratch.</>}
                  </td>
                </tr>
              ) : (
                filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-[#F3F7FF]/50 transition">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-sm text-slate-900">{t.name}</div>
                      {t.description && (
                        <div className="text-[11px] text-slate-500 truncate max-w-[260px]">
                          {t.description}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                        {CATEGORY_LABELS[t.category as DocumentCategory] || t.category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {t.pageCount}p · {t.fieldsCount} fields
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {t.requestsCount} sent
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">
                      {new Date(t.updatedAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/send?templateId=${t.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold"
                        >
                          <Send className="w-3 h-3" />
                          Use
                        </Link>
                        {activeTab === "signforms" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setEnabledSignForms((prev) => ({
                                  ...prev,
                                  [t.id]: !prev[t.id],
                                }))
                              }
                              title="Toggle public SignForm link (opt-in)"
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                                enabledSignForms[t.id]
                                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                              }`}
                            >
                              {enabledSignForms[t.id] ? "Public ON" : "Public OFF"}
                            </button>
                            {enabledSignForms[t.id] && (
                              <button
                                type="button"
                                onClick={() => void copyShareLink(t.id)}
                                title="Copy reusable SignForm link"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                              >
                                {copiedId === t.id ? (
                                  <Check className="w-3 h-3 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                                Link
                              </button>
                            )}
                          </>
                        )}
                        <Link
                          href={`/templates/${t.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold"
                        >
                          <SlidersHorizontal className="w-3 h-3" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleDelete(t.id)}
                          title="Delete template"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
