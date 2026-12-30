"use client";

import { useState } from "react";
import Link from "next/link";
import {
  HardDrive,
  Download,
  Search,
  FileText,
  Sparkles,
  Layers,
  ArrowRight,
} from "lucide-react";
import { formatBytes } from "@/lib/types";
import { getPlanConfig } from "@/lib/plans";

interface DriveFileItem {
  id: string;
  kind: "TEMPLATE" | "ORIGINAL" | "SIGNED";
  name: string;
  category: string;
  sizeBytes: number;
  createdAt: string;
  downloadUrl: string;
}

interface DriveClientProps {
  orgName: string;
  planTier: string;
  monthlyDocLimit: number;
  docsSentThisMonth: number;
  usedBytes: string;
  storageLimitBytes: string;
  files: DriveFileItem[];
}

export default function DriveClient({
  orgName,
  planTier,
  monthlyDocLimit,
  docsSentThisMonth,
  usedBytes,
  storageLimitBytes,
  files,
}: DriveClientProps) {
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState<"ALL" | "TEMPLATE" | "ORIGINAL" | "SIGNED">("ALL");
  const currentTier = planTier.toUpperCase();
  const used = Number(usedBytes);
  const quota = Math.max(1, Number(storageLimitBytes));
  const storagePct = Math.min(100, (used / quota) * 100);
  const docPct =
    monthlyDocLimit === -1 ? 0 : Math.min(100, (docsSentThisMonth / Math.max(1, monthlyDocLimit)) * 100);

  const filtered = files.filter((f) => {
    const matchesKind = kindFilter === "ALL" || f.kind === kindFilter;
    const matchesSearch = search.trim()
      ? f.name.toLowerCase().includes(search.trim().toLowerCase())
      : true;
    return matchesKind && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Drive Overview & Quota Meters */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center shadow-xs">
              <HardDrive className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {orgName} — Cloud Storage &amp; Usage
                </h1>
                <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60 uppercase tracking-wide">
                  {currentTier === "SUPER ADMIN · UNLIMITED"
                    ? currentTier
                    : getPlanConfig(currentTier).name}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Real-time storage metering for templates, uploaded contracts, and signed document records.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/templates/create"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 shadow-2xs transition hover:bg-slate-50"
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" />
              Upload PDF
            </Link>
            <Link
              href="/requests/new"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 shadow-2xs transition hover:bg-emerald-100"
            >
              Send for Signature
            </Link>
            <Link
              href="/settings?tab=billing"
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1D4ED8]"
            >
              Manage Billing
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Meters Grid: Document Cap + Storage Quota */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Meter 1: Monthly Document Quota */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <FileText className="w-4 h-4 text-blue-600" />
                Monthly Documents Quota
              </div>
              <div className="text-xs font-bold text-slate-900">
                {monthlyDocLimit === -1 ? (
                  <span className="text-emerald-700 font-extrabold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> Custom Document Limit
                  </span>
                ) : (
                  <span>
                    {docsSentThisMonth} / {monthlyDocLimit} sent this month
                  </span>
                )}
              </div>
            </div>

            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${
                  monthlyDocLimit === -1
                    ? "bg-emerald-600 w-full"
                    : docPct >= 90
                      ? "bg-rose-600"
                      : "bg-blue-600"
                }`}
                style={{
                  width:
                    monthlyDocLimit === -1
                      ? "100%"
                      : `${Math.max(docPct, docsSentThisMonth > 0 ? 5 : 0)}%`,
                }}
              />
            </div>

            <div className="text-[11px] text-slate-500 flex justify-between">
              <span>
                {monthlyDocLimit === -1
                  ? "Business Pro tier active"
                  : `${Math.max(0, monthlyDocLimit - docsSentThisMonth)} documents remaining`}
              </span>
              {monthlyDocLimit !== -1 && (
                <span className="font-semibold text-blue-700">{monthlyDocLimit} docs/month cap</span>
              )}
            </div>
          </div>

          {/* Meter 2: Cloud Storage Capacity */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <HardDrive className="w-4 h-4 text-blue-600" />
                Cloud Drive Storage
              </div>
              <div className="text-xs font-bold text-slate-900">
                {formatBytes(used)} / {formatBytes(quota)} used
              </div>
            </div>

            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${storagePct >= 90 ? "bg-rose-600" : "bg-blue-600"}`}
                style={{ width: `${Math.max(storagePct, used > 0 ? 3 : 0)}%` }}
              />
            </div>

            <div className="text-[11px] text-slate-500 flex justify-between">
              <span>{storagePct.toFixed(1)}% space utilized</span>
              <span className="font-semibold text-slate-700">{formatBytes(quota)} capacity</span>
            </div>
          </div>
        </div>
      </div>

      {/* File Browser & PDF Downloader */}
      <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
        <div className="p-5 border-b border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-50/50">
          <div className="flex flex-wrap items-center gap-2">
            <div className="font-bold text-slate-900 text-sm flex items-center gap-2 mr-2">
              <Layers className="w-4 h-4 text-blue-600" />
              Stored Cloud Documents ({filtered.length})
            </div>
            {(["ALL", "TEMPLATE", "ORIGINAL", "SIGNED"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKindFilter(k)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                  kindFilter === k
                    ? "bg-blue-600 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {k === "ALL" ? "All" : k === "TEMPLATE" ? "Templates" : k === "ORIGINAL" ? "Originals" : "Signed PDFs"}
              </button>
            ))}
          </div>
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files in Drive..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 shadow-2xs"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-14 text-center text-xs text-slate-500">
            No files in Cloud Drive yet. Upload templates or send documents to start saving.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((f) => (
              <div
                key={`${f.kind}-${f.id}`}
                className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50 transition"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100/80 text-blue-700 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{f.name}</div>
                    <div className="text-xs text-slate-500 flex gap-2">
                      <span className="font-semibold text-blue-700">{f.kind}</span>
                      {f.sizeBytes > 0 && <span>• {formatBytes(f.sizeBytes)}</span>}
                      <span>• {new Date(f.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <a
                  href={f.downloadUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shrink-0 cursor-pointer transition shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
