"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  FilePlus2,
  FileText,
  GripVertical,
  Loader2,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from "lucide-react";
import {
  CORPORATE_ROLE_META,
  ROLE_COLORS,
  type CorporateRecipientRole,
  type DocumentCategory,
} from "@/lib/types";

interface RoleDraft {
  id: string;
  name: string;
  roleType: CorporateRecipientRole;
  delivery: "Email" | "WhatsApp" | "SMS";
}

interface ClauseDraft {
  id: string;
  heading: string;
  body: string;
}

const DOC_TYPES: { id: string; label: string; category: DocumentCategory; desc: string }[] = [
  { id: "gov", label: "Government Document", category: "GENERAL", desc: "Circulars, tenders, affidavits & statutory filings" },
  { id: "corp", label: "Corporate Agreement", category: "GENERAL", desc: "Board approvals, vendor contracts & MSAs" },
  { id: "legal", label: "Legal / NDA", category: "GENERAL", desc: "Non-disclosure, indemnity & legal declarations" },
  { id: "hr", label: "HR / Offer Letter", category: "HR_EMPLOYEE", desc: "Employment offers, policies & onboarding" },
  { id: "construction", label: "Construction / Work Order", category: "WORK_ORDER", desc: "BOQs, drawings, site handovers & subcontracts" },
  { id: "realestate", label: "Real Estate / Lease", category: "HANDOVER_CERTIFICATE", desc: "Leases, deeds, NOCs & tenant handovers" },
  { id: "blank", label: "Custom Blank Template", category: "GENERAL", desc: "Start clean with custom clauses & fields" },
];

const FIELD_LIBRARY = [
  "Signature",
  "Initials",
  "Date Signed",
  "Full Name",
  "Text Input",
  "Checkbox",
  "Dropdown",
  "Selfie Photo Proof",
  "GPS Pin",
  "Witness Attestation Block",
];

const MERGE_VARS = ["{{signer_name}}", "{{date}}", "{{company}}", "{{amount}}"];

export default function TemplateStudioClient({
  organizationName,
  userName,
  userRole,
  isSuperAdmin,
}: {
  organizationName: string;
  userName: string;
  userRole: string;
  isSuperAdmin: boolean;
}) {
  const router = useRouter();
  const canPublish = isSuperAdmin || ["OWNER", "ADMIN", "MEMBER"].includes(userRole);

  const [mode, setMode] = useState<"upload" | "scratch">("upload");
  const [selectedDocType, setSelectedDocType] = useState("corp");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);

  // Structured builder clauses
  const [clauses, setClauses] = useState<ClauseDraft[]>([
    {
      id: "c1",
      heading: "1. Parties & Effective Date",
      body: "This agreement is entered into between {{company}} and {{signer_name}} on {{date}}.",
    },
    {
      id: "c2",
      heading: "2. Scope & Commercial Terms",
      body: "Both parties agree to the obligations and commercial value of {{amount}} as specified in the annexed schedules.",
    },
    {
      id: "c3",
      heading: "3. Execution & Witness Attestation",
      body: "Signed electronically with timestamped audit trail and optional identity verification.",
    },
  ]);

  // Recipient roles & routing
  const [sendInOrder, setSendInOrder] = useState(true);
  const [roles, setRoles] = useState<RoleDraft[]>([
    { id: "r1", name: "Primary Signer", roleType: "SIGNER", delivery: "Email" },
    { id: "r2", name: "Authorized Witness", roleType: "WITNESS", delivery: "Email" },
  ]);

  // Governance & settings
  const [visibility, setVisibility] = useState<"PRIVATE" | "TEAM" | "ORG">("TEAM");
  const [daysToComplete, setDaysToComplete] = useState(15);
  const [requireSelfie, setRequireSelfie] = useState(false);
  const [requireGps, setRequireGps] = useState(false);
  const [autoReminders, setAutoReminders] = useState(true);
  const [reminderEveryDays, setReminderEveryDays] = useState(3);
  const [noteToAll, setNoteToAll] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const activeDocType = DOC_TYPES.find((d) => d.id === selectedDocType) || DOC_TYPES[1];

  function addRole(presetType: CorporateRecipientRole = "SIGNER", label?: string) {
    setRoles((prev) => [
      ...prev,
      {
        id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: label || `${CORPORATE_ROLE_META[presetType].shortLabel} ${prev.length + 1}`,
        roleType: presetType,
        delivery: "Email",
      },
    ]);
  }

  function moveRole(index: number, delta: -1 | 1) {
    setRoles((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function insertVar(clauseId: string, token: string) {
    setClauses((prev) =>
      prev.map((c) => (c.id === clauseId ? { ...c, body: `${c.body} ${token}` } : c))
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canPublish) {
      setError("Your workspace role (Viewer) does not have permission to create templates.");
      return;
    }
    if (mode === "upload" && !file) {
      setError("Please drag and drop or select a PDF, Word, or Excel file.");
      return;
    }
    if (!name.trim() && mode === "scratch") {
      setError("Enter a Template Name for your structured document.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append(
        "name",
        name.trim() || (file ? file.name.replace(/\.(pdf|docx|doc|xlsx|xls|csv)$/i, "") : activeDocType.label)
      );
      fd.append("category", activeDocType.category);
      fd.append(
        "description",
        [
          description.trim(),
          `Type: ${activeDocType.label}`,
          `Visibility: ${visibility}`,
          sendInOrder ? "Routing: Sequential" : "Routing: Parallel",
          noteToAll.trim() ? `Note: ${noteToAll.trim()}` : "",
        ]
          .filter(Boolean)
          .join(" | ")
      );
      fd.append("requirePhotoLocation", String(requireSelfie || requireGps));
      fd.append(
        "rolesJson",
        JSON.stringify(
          roles.map((r, idx) => ({
            name: r.name.trim() || `Recipient ${idx + 1}`,
            color: ROLE_COLORS[idx % ROLE_COLORS.length],
            roleType: r.roleType,
          }))
        )
      );

      if (mode === "upload" && file) {
        fd.append("file", file);
      } else {
        fd.append(
          "structuredContent",
          JSON.stringify({
            title: name.trim() || activeDocType.label,
            docTypeLabel: activeDocType.label,
            organizationName,
            clauses,
            includeWitnessBlock: roles.some((r) => r.roleType === "WITNESS"),
          })
        );
      }

      const res = await fetch("/api/templates", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create template.");
        return;
      }
      router.push(`/templates/${data.template.id}`);
    } catch {
      setError("Network error while creating template.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col min-h-[calc(100vh-8rem)] space-y-6 pb-24">
      {/* Sticky Top Header */}
      <div className="sticky top-16 z-10 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-4 bg-white/95 backdrop-blur-md border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/templates"
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 shrink-0"
            title="Back to Templates"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight truncate">
              Custom Template Studio
            </h1>
            <p className="text-xs text-slate-500 truncate">
              {organizationName} · Corporate, Government, Witness &amp; Role-Based Templates
            </p>
          </div>
        </div>

        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold shrink-0">
          <button
            type="button"
            onClick={() => setMode("upload")}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              mode === "upload" ? "bg-white text-[#2563EB] shadow-xs" : "text-slate-600"
            }`}
          >
            Upload PDF
          </button>
          <button
            type="button"
            onClick={() => setMode("scratch")}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
              mode === "scratch" ? "bg-white text-[#2563EB] shadow-xs" : "text-slate-600"
            }`}
          >
            Build from Scratch
          </button>
        </div>
      </div>

      {!canPublish && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0" />
          Your role ({userRole}) has view-only access. Ask an Admin or Owner to publish templates.
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        {/* Main Builder Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Document Type Picker */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">1. Choose Document Type</h2>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {DOC_TYPES.map((dt) => {
                const active = selectedDocType === dt.id;
                return (
                  <button
                    key={dt.id}
                    type="button"
                    onClick={() => setSelectedDocType(dt.id)}
                    className={`text-left p-3.5 rounded-xl border transition cursor-pointer h-full ${
                      active
                        ? "border-[#2563EB] bg-blue-50/70 ring-1 ring-[#2563EB]"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900">{dt.label}</div>
                    <div className="text-[11px] text-slate-500 mt-1 leading-snug">{dt.desc}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Document Details + Upload / Clauses */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              2. {mode === "upload" ? "Upload Source Document" : "Structured Clauses & Variables"}
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Template Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={`e.g. ${activeDocType.label}`}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description (optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Shown to team members using this template"
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#2563EB]"
                />
              </div>
            </div>

            {mode === "upload" ? (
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
                  }
                }}
                className={`block border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${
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
                    if (f && !name) setName(f.name.replace(/\.(pdf|docx|doc|xlsx|xls|csv)$/i, ""));
                  }}
                  className="hidden"
                />
                <FilePlus2 className="w-8 h-8 text-[#2563EB] mx-auto mb-2" />
                <div className="text-sm font-semibold text-slate-800">
                  {file ? file.name : "Drag & drop PDF, Word (.docx), or Excel — or click to browse"}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Auto-converts Word/Excel to PDF so you can drag signature &amp; witness fields onto pages
                </div>
              </label>
            ) : (
              <div className="space-y-3">
                {clauses.map((c) => (
                  <div key={c.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={c.heading}
                        onChange={(e) =>
                          setClauses((prev) =>
                            prev.map((item) =>
                              item.id === c.id ? { ...item, heading: e.target.value } : item
                            )
                          )
                        }
                        className="flex-1 h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-900"
                      />
                      {clauses.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setClauses((prev) => prev.filter((item) => item.id !== c.id))}
                          className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="Remove section"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <textarea
                      rows={3}
                      value={c.body}
                      onChange={(e) =>
                        setClauses((prev) =>
                          prev.map((item) =>
                            item.id === c.id ? { ...item, body: e.target.value } : item
                          )
                        )
                      }
                      className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 leading-relaxed"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-semibold uppercase text-slate-500 mr-1">
                        Insert variable:
                      </span>
                      {MERGE_VARS.map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => insertVar(c.id, v)}
                          className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-[10px] font-mono font-semibold text-[#2563EB] hover:bg-blue-100 cursor-pointer"
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setClauses((prev) => [
                      ...prev,
                      {
                        id: `c_${Date.now()}`,
                        heading: `${prev.length + 1}. Additional Clause`,
                        body: "Enter clause terms here...",
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Section / Clause
                </button>
              </div>
            )}
          </section>

          {/* Corporate & Witness Roles */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                3. Recipient Roles &amp; Witness Routing
              </h2>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendInOrder}
                    onChange={(e) => setSendInOrder(e.target.checked)}
                    className="rounded border-slate-300 text-[#2563EB]"
                  />
                  Sequential (1 → 2 → 3)
                </label>
                <button
                  type="button"
                  onClick={() => addRole("WITNESS", "Witness")}
                  className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  + Add Witness
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {roles.map((r, idx) => (
                <div
                  key={r.id}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70"
                >
                  <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="w-6 h-6 rounded-md bg-blue-100 text-[#2563EB] text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={r.name}
                    onChange={(e) =>
                      setRoles((prev) =>
                        prev.map((item) =>
                          item.id === r.id ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                    className="flex-1 min-w-[130px] h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                    placeholder="Role label"
                  />
                  <select
                    value={r.roleType}
                    onChange={(e) =>
                      setRoles((prev) =>
                        prev.map((item) =>
                          item.id === r.id
                            ? { ...item, roleType: e.target.value as CorporateRecipientRole }
                            : item
                        )
                      )
                    }
                    className="h-9 px-2 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  >
                    {(Object.keys(CORPORATE_ROLE_META) as CorporateRecipientRole[]).map((key) => (
                      <option key={key} value={key}>
                        {CORPORATE_ROLE_META[key].label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={r.delivery}
                    onChange={(e) =>
                      setRoles((prev) =>
                        prev.map((item) =>
                          item.id === r.id
                            ? { ...item, delivery: e.target.value as "Email" | "WhatsApp" | "SMS" }
                            : item
                        )
                      )
                    }
                    className="h-9 px-2 rounded-lg border border-slate-200 bg-white text-xs"
                  >
                    <option>Email</option>
                    <option>WhatsApp</option>
                    <option>SMS</option>
                  </select>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveRole(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveRole(idx, 1)}
                      disabled={idx === roles.length - 1}
                      className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    {roles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setRoles((prev) => prev.filter((item) => item.id !== r.id))}
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => addRole("SIGNER")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" /> Add Signer Role
              </button>
              <button
                type="button"
                onClick={() => addRole("APPROVER", "Approver")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:underline cursor-pointer"
              >
                + Add Approver
              </button>
              <button
                type="button"
                onClick={() => addRole("CC", "CC Copy")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:underline cursor-pointer"
              >
                + Add CC Recipient
              </button>
            </div>
          </section>

          {/* Collapsible Advanced Settings */}
          <section className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="w-full px-6 py-4 flex items-center justify-between text-sm font-bold text-slate-900 bg-slate-50/70 cursor-pointer"
            >
              <span>4. Advanced Security &amp; Reminder Settings</span>
              {showAdvanced ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showAdvanced && (
              <div className="p-6 space-y-4 border-t border-slate-100 text-xs">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Days to complete
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={daysToComplete}
                      onChange={(e) => setDaysToComplete(Number(e.target.value) || 15)}
                      className="w-full h-9 px-3 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Reminder frequency (days)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={reminderEveryDays}
                      onChange={(e) => setReminderEveryDays(Number(e.target.value) || 3)}
                      className="w-full h-9 px-3 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-4">
                  <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={requireSelfie}
                      onChange={(e) => setRequireSelfie(e.target.checked)}
                    />
                    Require Selfie Photo Proof
                  </label>
                  <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={requireGps}
                      onChange={(e) => setRequireGps(e.target.checked)}
                    />
                    Require GPS Location Stamp
                  </label>
                  <label className="inline-flex items-center gap-2 font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoReminders}
                      onChange={(e) => setAutoReminders(e.target.checked)}
                    />
                    Automatic reminders
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={noteToAll}
                  onChange={(e) => setNoteToAll(e.target.value)}
                  placeholder="Optional note to all recipients..."
                  className="w-full p-2.5 rounded-lg border border-slate-300"
                />
              </div>
            )}
          </section>
        </div>

        {/* Right Governance & Field Library Rail (sticky, clean, never clipped) */}
        <div className="space-y-6 lg:sticky lg:top-36">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
              Template Governance
            </div>
            <div className="space-y-2 text-xs">
              {[
                { id: "PRIVATE" as const, label: "Private", desc: `Only visible to ${userName}` },
                { id: "TEAM" as const, label: "Team Shared", desc: "Visible to assigned team members" },
                { id: "ORG" as const, label: "Organization-Wide", desc: `Available across ${organizationName}` },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVisibility(v.id)}
                  className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                    visibility === v.id
                      ? "border-[#2563EB] bg-blue-50/70"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="font-bold text-slate-900">{v.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{v.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
              Reusable Field Library
            </div>
            <p className="text-xs text-slate-500">
              After saving, drag and drop any of these fields directly onto your PDF pages:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {FIELD_LIBRARY.map((field) => (
                <span
                  key={field}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-700"
                >
                  <FileText className="w-3 h-3 text-[#2563EB]" />
                  {field}
                </span>
              ))}
            </div>
            {roles.some((r) => r.roleType === "WITNESS") && (
              <div className="mt-3 p-3 rounded-xl border border-emerald-200 bg-emerald-50 text-[11px] text-emerald-900 flex items-start gap-2">
                <Users className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-700" />
                <span>
                  <strong>Witness Attestation Enabled:</strong> Witness details, timestamp, and attestation block will be attached to the final PDF.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 lg:left-60 z-20 border-t border-slate-200 bg-white/95 backdrop-blur-md px-4 sm:px-6 lg:px-8 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom,0px))] flex items-center justify-end gap-2.5 shadow-lg">
        <Link
          href="/templates"
          className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={submitting || !canPublish}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer shadow-sm shadow-blue-600/20 transition"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>Save &amp; Place Fields</span>
        </button>
      </div>
    </form>
  );
}
