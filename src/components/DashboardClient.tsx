"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  FileText,
  Clock,
  CheckCircle2,
  Files,
  ExternalLink,
  Download,
  Eye,
  PenTool,
  Search,
  FileSpreadsheet,
  Trash2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  X,
  Filter,
} from "lucide-react";
import { CATEGORY_LABELS, type DocumentCategory } from "@/lib/types";

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  DELIVERED: "Delivered",
  VIEWED: "Viewed",
  PENDING_SIGNATURE: "Pending signature",
  PARTIALLY_SIGNED: "Partially signed",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
};

export interface DashboardRequestItem {
  id: string;
  title: string;
  projectName: string;
  category: string;
  status: string;
  hasSignedPdf?: boolean;
  createdAt: string;
  completedAt: string | null;
  signers: {
    id: string;
    role: string;
    name: string;
    email: string;
    phone: string;
    status: string;
    token: string;
  }[];
}

interface DashboardClientProps {
  requests: DashboardRequestItem[];
  templateCount: number;
  creditBalance: number;
  planName?: string;
  planTier?: string;
  userId?: string;
  userName?: string;
  userRole?: string;
  initialView?: "dashboard" | "documents";
  initialSearch?: string;
  trialActive?: boolean;
  trialExpired?: boolean;
  trialDaysRemaining?: number;
}

export default function DashboardClient({
  requests: initialRequests,
  templateCount,
  creditBalance,
  planName = "Personal",
  planTier = "FREE",
  userId,
  userName,
  userRole,
  initialView = "dashboard",
  initialSearch = "",
  trialActive = false,
  trialExpired = false,
  trialDaysRemaining = 0,
}: DashboardClientProps) {
  const isSuperAdminUser = String(userRole || "").toUpperCase() === "SUPER_ADMIN";
  const isDocumentsView = initialView === "documents";
  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const rawName = (userName || "").trim();
  const isGenericName = /^(platform admin|technical admin|admin|administrator|user|new customer|md|owner)$/i.test(rawName);
  const firstName = isGenericName ? "" : rawName.split(/\s+/)[0] || "";
  const greetingHeading = firstName ? `${timeGreeting}, ${firstName}` : "Welcome back";
  const router = useRouter();
  const [requests, setRequests] = useState<DashboardRequestItem[]>(initialRequests);
  const [availableCredits, setAvailableCredits] = useState(creditBalance);
  const [filterCat, setFilterCat] = useState<string>("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);

  useEffect(() => {
    setSearchQuery(initialSearch);
  }, [initialSearch]);
  const quickstartKey = `se_quickstart_dismissed_${userId || "default"}`;
  const [showQuickstart, setShowQuickstart] = useState<boolean>(true);

  useEffect(() => {
    try {
      if (localStorage.getItem(quickstartKey) === "1") {
        setShowQuickstart(false);
      }
    } catch {
      // ignore storage errors
    }
  }, [quickstartKey]);

  function dismissQuickstart() {
    setShowQuickstart(false);
    try {
      localStorage.setItem(quickstartKey, "1");
    } catch {
      // ignore storage errors
    }
  }

  // Auto-poll in background every 4s to keep requests and status counters fresh without manual reload
  useEffect(() => {
    let isMounted = true;
    const interval = setInterval(async () => {
      if (typeof document !== "undefined" && document.hidden) return;
      try {
        const res = await fetch("/api/requests", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (json.requests && isMounted) {
          if (typeof json.creditBalance === "number") setAvailableCredits(json.creditBalance);
          setRequests(
            json.requests.map((r: any) => ({
              id: r.id,
              title: r.title,
              projectName: r.projectName,
              category: r.category,
              status: r.status === "PENDING" ? "PENDING_SIGNATURE" : r.status === "PARTIAL" ? "PARTIALLY_SIGNED" : r.status === "DECLINED" || r.status === "VOIDED" ? "REJECTED" : r.status,
              hasSignedPdf: Boolean(r.signedPdfPath),
              createdAt: new Date(r.createdAt).toISOString(),
              completedAt: r.completedAt ? new Date(r.completedAt).toISOString() : null,
              signers: (r.signers || []).map((s: any) => ({
                id: s.id,
                role: s.role,
                name: s.name,
                email: s.email,
                phone: s.phone,
                status: s.status,
                token: s.token,
              })),
            }))
          );
        }
      } catch {}
    }, 4000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  async function handleDeleteRequest(id: string, title: string) {
    if (!confirm(`Delete agreement "${title}" permanently?`)) return;
    const res = await fetch(`/api/requests/${id}`, { method: "DELETE" });
    if (res.ok) {
      setRequests((prev) => prev.filter((r) => r.id !== id));
      router.refresh();
    }
  }

  const filtered = requests.filter((r) => {
    if (filterCat !== "ALL" && r.category !== filterCat) return false;
    if (filterStatus !== "ALL" && r.status !== filterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const inTitle = r.title.toLowerCase().includes(q);
      const inProject = r.projectName.toLowerCase().includes(q);
      const inSigners = r.signers.some(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.phone.toLowerCase().includes(q)
      );
      if (!inTitle && !inProject && !inSigners) return false;
    }
    return true;
  });

  function exportCsv() {
    const headers = [
      "Request ID",
      "Document Title",
      "Project / Reference",
      "Category",
      "Status",
      "Signers Breakdown",
      "Created At",
      "Completed At",
    ];
    const rows = filtered.map((r) => [
      r.id,
      r.title,
      r.projectName || "",
      CATEGORY_LABELS[r.category as DocumentCategory] || r.category,
      r.status,
      r.signers
        .map(
          (s) =>
            `${s.name} (${s.role}: ${s.status}${s.phone ? ` | ${s.phone}` : ""}${s.email ? ` | ${s.email}` : ""})`
        )
        .join("; "),
      new Date(r.createdAt).toLocaleString(),
      r.completedAt ? new Date(r.completedAt).toLocaleString() : "",
    ]);
    const csv = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `standard-esign-agreements-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const pendingCount = requests.filter(
    (r) => ["SENT", "DELIVERED", "VIEWED", "PENDING_SIGNATURE", "PARTIALLY_SIGNED"].includes(r.status)
  ).length;
  const completedCount = requests.filter((r) => r.status === "COMPLETED").length;

  return (
    <div className="space-y-5 pb-10">
      {/* Compact Executive SaaS Header with Integrated Plan & Credits Pill */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-100/80 text-blue-700 text-[11px] font-bold tracking-wide uppercase mb-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            {isDocumentsView ? "All Agreements" : "Document signing workspace"}
          </div>
          <h1 className="text-2xl sm:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
            {isDocumentsView ? "Documents & Agreements" : greetingHeading}
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-xl leading-relaxed">
            {isDocumentsView
              ? "Search, filter, track, sign, and download all agreements in one focused view."
              : "Prepare, send, sign, and track agreements with optional selfie and GPS verification."}
          </p>
        </div>

        {/* Right: Plan & Credits Pill + Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
          {isSuperAdminUser ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span className="font-bold">Super Admin</span>
              <span className="h-3 w-px bg-emerald-300" />
              <span>Unlimited Access</span>
            </div>
          ) : trialActive ? (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/settings?tab=billing"
                className="inline-flex flex-wrap items-center gap-2 rounded-full border border-blue-200 bg-blue-50/90 px-3.5 py-2 text-xs font-semibold text-blue-900 hover:border-blue-300 hover:bg-blue-100/70 transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                <span className="font-bold text-[#2563EB]">
                  Trial · {trialDaysRemaining} {trialDaysRemaining === 1 ? "day" : "days"} left
                </span>
                <span className="h-3 w-px bg-blue-200" />
                <span>Full Access</span>
                <span className="h-3 w-px bg-blue-200" />
                <span>
                  <strong>{availableCredits}</strong> {availableCredits === 1 ? "credit" : "credits"}
                </span>
              </Link>
              <Link
                href="/settings?tab=billing"
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800"
              >
                Upgrade Plan
              </Link>
            </div>
          ) : (
            <div
              className={`inline-flex flex-wrap items-center gap-2.5 rounded-full border px-3.5 py-2 text-xs font-semibold ${
                trialExpired || availableCredits === 0
                  ? "border-amber-300 bg-amber-50 text-amber-900"
                  : "border-blue-200 bg-[#F3F7FF] text-slate-800"
              }`}
            >
              <span className={`font-bold ${trialExpired ? "text-amber-800" : "text-[#2563EB]"}`}>
                {trialExpired ? "Limited Access" : planName}
              </span>
              <span className="h-3 w-px bg-slate-300" />
              <span>
                <strong>{availableCredits}</strong> {availableCredits === 1 ? "credit" : "credits"} left
              </span>
              {(planTier === "FREE" || trialExpired || availableCredits === 0) && (
                <>
                  <span className="h-3 w-px bg-slate-300" />
                  <Link
                    href="/settings?tab=billing"
                    className="font-bold text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
                  >
                    Upgrade
                  </Link>
                </>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/templates/create"
              className="px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100/80 text-emerald-800 text-xs font-bold transition shadow-2xs flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4 text-emerald-600" />
              <span>Upload &amp; Send</span>
            </Link>
            <Link
              href="/templates"
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700 text-xs font-bold transition shadow-2xs flex items-center gap-1.5"
            >
              <Files className="w-4 h-4 text-slate-500" />
              <span>Templates</span>
            </Link>
            <Link
              href="/requests/new"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-sm shadow-blue-600/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Send for Signature</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Compact Collapsible Quickstart Guide (Dismissal Persisted, hidden on Documents view) */}
      {!isDocumentsView && showQuickstart && (
        <div className="bg-gradient-to-r from-[#0F172A] via-[#13264D] to-[#0F172A] px-5 py-4 rounded-2xl text-white shadow-md border border-slate-800 relative overflow-hidden">
          <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
                Quickstart 3-Step Workflow
              </h2>
            </div>
            <button
              type="button"
              onClick={dismissQuickstart}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition cursor-pointer"
              title="Dismiss quickstart"
              aria-label="Dismiss quickstart"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 pt-3">
            <Link
              href="/templates"
              className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-blue-400/40 transition group flex items-start gap-2.5"
            >
              <div className="w-6 h-6 shrink-0 rounded-md bg-blue-500/25 text-blue-200 flex items-center justify-center font-bold text-[11px]">
                1
              </div>
              <div>
                <div className="font-bold text-white text-xs group-hover:text-blue-200 flex items-center gap-1">
                  Upload Agreement <ArrowRight className="w-3 h-3" />
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                  Any PDF contract, quote, NDA, or work order.
                </p>
              </div>
            </Link>

            <Link
              href="/templates"
              className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-blue-400/40 transition group flex items-start gap-2.5"
            >
              <div className="w-6 h-6 shrink-0 rounded-md bg-blue-500/25 text-blue-200 flex items-center justify-center font-bold text-[11px]">
                2
              </div>
              <div>
                <div className="font-bold text-white text-xs group-hover:text-blue-200 flex items-center gap-1">
                  Place Signature Fields <ArrowRight className="w-3 h-3" />
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                  Drag signature, date, and Selfie/GPS boxes.
                </p>
              </div>
            </Link>

            <Link
              href="/requests/new"
              className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-blue-400/40 transition group flex items-start gap-2.5"
            >
              <div className="w-6 h-6 shrink-0 rounded-md bg-blue-500/25 text-blue-200 flex items-center justify-center font-bold text-[11px]">
                3
              </div>
              <div>
                <div className="font-bold text-white text-xs group-hover:text-blue-200 flex items-center gap-1">
                  Send Link Instantly <ArrowRight className="w-3 h-3" />
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                  Deliver via WhatsApp, Email, or SMS.
                </p>
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* World-Class Bento-Grid Metric Cards (2x2 on mobile, 4-col on desktop) */}
      {!isDocumentsView && (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
        {/* Card 1: Total Agreements */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Agreements
            </span>
            <div className="w-10 h-10 rounded-2xl bg-slate-100 border border-slate-200/60 text-slate-700 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {requests.length}
            </div>
            <div className="text-xs font-semibold text-slate-400 mt-1">
              Active agreement records
            </div>
          </div>
        </div>

        {/* Card 2: Awaiting Signature */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Awaiting Signature
            </span>
            <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/60 text-amber-700 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-black text-amber-700 tracking-tight">
              {pendingCount}
            </div>
            <div className="text-xs font-semibold text-amber-800/80 mt-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              Pending counter-sign
            </div>
          </div>
        </div>

        {/* Card 3: Executed & Sealed */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Executed &amp; Sealed
            </span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/60 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-black text-emerald-700 tracking-tight">
              {completedCount}
            </div>
            <div className="text-xs font-semibold text-emerald-800/80 mt-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Completed documents
            </div>
          </div>
        </div>

        {/* Card 4: Contract Templates */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Contract Templates
            </span>
            <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-200/60 text-blue-700 flex items-center justify-center">
              <Files className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-black text-slate-900 tracking-tight">
              {templateCount}
            </div>
            <div className="text-xs font-semibold text-blue-600 mt-1">
              Reusable contract forms
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Main Table Container */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Search, Status & Category Filters */}
        <div className="p-5 sm:p-6 border-b border-slate-200/80 space-y-4 bg-slate-50/40">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search agreement, signer name, phone, or email..."
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition shadow-2xs"
              />
            </div>

            {/* Status Filter & Export Button */}
            <div className="flex items-center gap-2.5">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none shadow-2xs cursor-pointer"
              >
                <option value="ALL">All Statuses</option>
                <option value="DRAFT">Draft</option>
                <option value="SENT">Sent</option>
                <option value="DELIVERED">Delivered</option>
                <option value="VIEWED">Viewed</option>
                <option value="PENDING_SIGNATURE">Pending signature</option>
                <option value="PARTIALLY_SIGNED">Partially signed</option>
                <option value="COMPLETED">Completed</option>
                <option value="REJECTED">Rejected</option>
                <option value="EXPIRED">Expired</option>
              </select>

              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 rounded-xl text-xs font-bold text-slate-700 transition shadow-2xs cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Category Filter Pills (wrap cleanly on laptop & mobile) */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setFilterCat("ALL")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition ${
                filterCat === "ALL"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              All Agreements ({requests.length})
            </button>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilterCat(key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition ${
                  filterCat === key
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Requests Table */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-3.5 shadow-2xs">
              <FileText className="w-7 h-7" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">
              {requests.length === 0
                ? "No agreements in this workspace"
                : "No matching documents found"}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
              {requests.length === 0
                ? "Upload a document template or start your first signature request to begin collecting electronic signatures."
                : "Try selecting All Categories or clearing your search and status filter."}
            </p>
            {requests.length === 0 && (
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/requests/new"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#2563EB] text-white text-xs font-bold hover:bg-[#1D4ED8] shadow-md shadow-blue-600/20 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Send your first agreement
                </Link>
                <Link
                  href="/templates"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 transition"
                >
                  <Files className="w-3.5 h-3.5" />
                  Browse templates
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">
                  <th className="py-3.5 px-5 min-w-[220px]">Document / Reference</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Category</th>
                  <th className="py-3.5 px-4 min-w-[220px]">Signers &amp; Audit Status</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3.5 px-5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/80 transition group">
                    {/* Title & Project */}
                    <td className="py-4 px-5">
                      <Link
                        href={`/requests/${req.id}`}
                        className="font-bold text-slate-900 text-sm hover:text-blue-600 transition flex items-center gap-1.5"
                      >
                        <span>{req.title}</span>
                      </Link>
                      {req.projectName && (
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Ref: {req.projectName}
                        </div>
                      )}
                    </td>

                    {/* Category */}
                    <td className="py-4 px-4 text-xs font-semibold text-slate-600 whitespace-nowrap">
                      <span className="inline-flex whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium text-[11px]">
                        {CATEGORY_LABELS[req.category as DocumentCategory] || req.category}
                      </span>
                    </td>

                    {/* Signers Status */}
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1.5">
                        {req.signers.map((s) => (
                          <span
                            key={s.id}
                            className={`inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                              s.status === "SIGNED"
                                ? "bg-emerald-50 text-emerald-800 border-emerald-200/80"
                                : s.status === "VIEWED"
                                ? "bg-blue-50 text-blue-800 border-blue-200/80"
                                : "bg-slate-50 text-slate-700 border-slate-200"
                            }`}
                          >
                            {s.status === "SIGNED" && (
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            )}
                            {s.status === "VIEWED" && (
                              <Clock className="w-3 h-3 text-blue-600" />
                            )}
                            <span>{s.name}</span>
                            <span className="text-[10px] opacity-70">
                              ({s.status === "VIEWED" ? "OPENED" : s.status})
                            </span>
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Overall Status */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      {req.status === "COMPLETED" ? (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Completed
                        </span>
                      ) : req.status === "PARTIALLY_SIGNED" ? (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                          Partially Signed
                        </span>
                      ) : ["SENT", "DELIVERED", "VIEWED", "PENDING_SIGNATURE"].includes(req.status) ? (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                          Pending Signature
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                          {STATUS_LABELS[req.status] || req.status}
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2 whitespace-nowrap">
                        {(() => {
                          const nextActive = req.signers.find(
                            (s) => s.status === "PENDING" || s.status === "VIEWED"
                          );
                          return nextActive && req.status !== "REJECTED" && req.status !== "EXPIRED" && req.status !== "COMPLETED" ? (
                            <Link
                              href={`/s/${nextActive.token}`}
                              target="_blank"
                              className="inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 !text-white text-xs font-bold shadow-xs transition"
                              title={`Sign as ${nextActive.name} (${nextActive.role})`}
                            >
                              <PenTool className="w-3.5 h-3.5 text-blue-300" />
                              <span>Sign Now</span>
                            </Link>
                          ) : null;
                        })()}

                        <a
                          href={`/api/requests/${req.id}/pdf?variant=${req.hasSignedPdf ? "signed" : "original"}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-200 hover:text-[#2563EB] text-slate-700 text-xs font-semibold transition shadow-2xs"
                          title={req.hasSignedPdf ? "View signed PDF" : "View document PDF"}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </a>

                        <a
                          href={`/api/requests/${req.id}/pdf?variant=${req.hasSignedPdf ? "signed" : "original"}&download=1`}
                          className={`inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-1.5 rounded-xl text-xs font-semibold shadow-xs transition ${
                            req.hasSignedPdf
                              ? "bg-emerald-600 hover:bg-emerald-700 !text-white"
                              : "border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                          }`}
                          title={req.hasSignedPdf ? "Download signed PDF and signing record" : "Download PDF"}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{req.hasSignedPdf ? "Signed PDF" : "Download"}</span>
                        </a>

                        <Link
                          href={`/requests/${req.id}`}
                          className="inline-flex items-center gap-1 whitespace-nowrap px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700 text-xs font-bold transition shadow-2xs"
                        >
                          <span>Manage</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDeleteRequest(req.id, req.title)}
                          title="Delete agreement record"
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
