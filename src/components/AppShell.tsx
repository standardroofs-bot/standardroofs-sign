"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Files,
  Link2,
  Send,
  HardDrive,
  FileEdit,
  Settings,
  LogOut,
  Bell,
  CheckCheck,
  Plus,
  ChevronDown,
  Sparkles,
  User,
  Lock,
  CreditCard,
  Menu,
  X,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Infinity as InfinityIcon,
} from "lucide-react";
import { BrandLogo, BrandLogoMark } from "@/components/BrandLogo";
import { getPlanConfig } from "@/lib/plans";

interface NotificationEvent {
  id: string;
  action: string;
  details: string;
  seenByAdmin: boolean;
  createdAt: string;
  request: { id: string; title: string };
}

interface OrgSummary {
  id: string;
  name: string;
  slug: string;
  plan: string;
  role: string;
}

interface AppShellProps {
  user: {
    name: string;
    email: string;
    role: string;
    title: string;
    activeOrg?: {
      id: string;
      name: string;
      plan: string;
      planTier?: string;
      creditBalance?: number;
    } | null;
    organizations?: OrgSummary[];
  };
  children: React.ReactNode;
}

export default function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [orgOpen, setOrgOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentQuery, setCurrentQuery] = useState("");
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentQuery(window.location.search || "");
    }
  }, [pathname]);
  const quickCreateRef = useRef<HTMLDivElement>(null);
  const [events, setEvents] = useState<NotificationEvent[]>([]);
  const [unread, setUnread] = useState(0);

  const isAdmin = String(user.role || "").toUpperCase() === "SUPER_ADMIN";
  const creditBalance = user.activeOrg?.creditBalance ?? 10;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (quickCreateRef.current && !quickCreateRef.current.contains(e.target as Node)) {
        setQuickCreateOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setUserMenuOpen(false);
        setOrgOpen(false);
        setNotifOpen(false);
        setMobileNavOpen(false);
        setQuickCreateOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  async function loadNotifications() {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setEvents(data.events || []);
      setUnread(data.unreadCount || 0);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 15000);
    return () => clearInterval(timer);
  }, []);

  async function markAllRead() {
    await fetch("/api/notifications", { method: "POST" });
    setUnread(0);
    setEvents((prev) => prev.map((e) => ({ ...e, seenByAdmin: true })));
  }

  async function switchOrg(orgId: string) {
    setOrgOpen(false);
    const res = await fetch("/api/orgs/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organizationId: orgId }),
    });
    if (res.ok) {
      router.refresh();
    }
  }

  async function createNewOrg() {
    const name = prompt("Enter New Organization / Company Name:");
    if (!name || !name.trim()) return;
    setOrgOpen(false);
    const res = await fetch("/api/organizations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create", name: name.trim() }),
    });
    if (res.ok) {
      router.refresh();
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function handleGlobalSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) {
      router.push("/dashboard");
      return;
    }
    router.push(`/dashboard?q=${encodeURIComponent(q)}`);
  }

  const navItems = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      match: (p: string, q: string) => p === "/dashboard" && !q.includes("view=documents"),
    },
    {
      href: "/dashboard?view=documents",
      label: "Documents",
      icon: FileText,
      match: (p: string, q: string) =>
        (p === "/dashboard" && q.includes("view=documents")) ||
        (p.startsWith("/requests/") && p !== "/requests/new"),
    },
    {
      href: "/templates",
      label: "Templates",
      icon: Files,
      match: (p: string, q: string) =>
        (p === "/templates" && !q.includes("tab=signforms")) ||
        (p.startsWith("/templates/") && p !== "/templates/create"),
    },
    { href: "/templates/create", label: "Create Template", icon: Plus, match: (p: string) => p === "/templates/create" },
    {
      href: "/templates?tab=signforms",
      label: "SignForms",
      icon: Link2,
      match: (p: string, q: string) => p === "/templates" && q.includes("tab=signforms"),
    },
    {
      href: "/send",
      label: "Send",
      icon: Send,
      match: (p: string) => p === "/send" || p === "/requests/new",
    },
    { href: "/drive", label: "Cloud Drive", icon: HardDrive, match: (p: string) => p.startsWith("/drive") },
    { href: "/editor", label: "PDF Editor", icon: FileEdit, match: (p: string) => p.startsWith("/editor") },
    { href: "/settings", label: "Settings", icon: Settings, match: (p: string) => p.startsWith("/settings") },
    ...(isAdmin
      ? [
          { href: "/owner", label: "Owner Portal", icon: Sparkles, match: (p: string) => p.startsWith("/owner") },
          { href: "/admin", label: "Command Center", icon: Sparkles, match: (p: string) => p.startsWith("/admin") },
        ]
      : []),
  ];

  const initials =
    user.name
      .split(" ")
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "US";

  const sidebarContent = (isMobile = false) => {
    const collapsed = !isMobile && sidebarCollapsed;
    return (
      <div className="flex h-full flex-col bg-[#0B1220] text-slate-200 select-none">
        {/* Top Brand Row */}
        <div className={`flex h-16 items-center border-b border-white/10 ${collapsed ? "justify-center px-2" : "justify-between gap-1 px-3"}`}>
          <Link
            href="/dashboard"
            onClick={() => setMobileNavOpen(false)}
            className="flex items-center min-w-0 shrink-0"
            title="Standard eSignature"
          >
            {collapsed ? (
              <BrandLogoMark size={32} variant="emblem" animated={false} />
            ) : (
              <BrandLogo
                size={20}
                wordmarkClassName="text-[13.5px]"
                lightText
                variant="inverse"
                animated={false}
              />
            )}
          </Link>
          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close sidebar"
              className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            !collapsed && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                title="Collapse sidebar"
                className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Expand button when collapsed */}
        {collapsed && !isMobile && (
          <div className="flex justify-center pt-2.5">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              title="Expand sidebar"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Quick Create Button */}
        <div ref={quickCreateRef} className={`relative px-3 pt-4 pb-2 ${collapsed ? "flex justify-center" : ""}`}>
          <button
            type="button"
            onClick={() => setQuickCreateOpen((v) => !v)}
            title="Quick Create"
            className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm shadow-sm shadow-blue-900/40 transition cursor-pointer ${
              collapsed ? "h-10 w-10" : "h-10 w-full px-3.5"
            }`}
          >
            <Plus className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Create New</span>}
          </button>

          {quickCreateOpen && (
            <div
              className={`absolute z-50 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-2xl text-slate-800 ${
                collapsed ? "left-full top-3 ml-2" : "left-3 right-3 top-full mt-1.5 w-auto"
              }`}
            >
              <Link
                href="/send"
                onClick={() => {
                  setQuickCreateOpen(false);
                  setMobileNavOpen(false);
                }}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold hover:bg-blue-50 hover:text-[#2563EB] transition"
              >
                <Send className="w-3.5 h-3.5" />
                Send for Signature
              </Link>
              <Link
                href="/templates/create"
                onClick={() => {
                  setQuickCreateOpen(false);
                  setMobileNavOpen(false);
                }}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold hover:bg-blue-50 hover:text-[#2563EB] transition"
              >
                <Files className="w-3.5 h-3.5" />
                Create Template
              </Link>
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Workspace navigation"
          className="flex-1 overflow-y-auto px-2.5 py-2 space-y-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.match(pathname, currentQuery);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  const qi = item.href.indexOf("?");
                  setCurrentQuery(qi >= 0 ? item.href.slice(qi) : "");
                  setMobileNavOpen(false);
                }}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all whitespace-nowrap ${
                  collapsed ? "justify-center px-0" : ""
                } ${
                  active
                    ? "bg-[#2563EB]/20 text-white border border-[#2563EB]/40 font-semibold"
                    : "text-slate-300 hover:bg-white/8 hover:text-white border border-transparent"
                }`}
              >
                <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? "text-blue-400" : "text-slate-400"}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Pinned Usage / Credits Indicator */}
        <div className="border-t border-white/10 p-3">
          {isAdmin ? (
            <Link
              href="/admin"
              onClick={() => setMobileNavOpen(false)}
              title="Super Admin · Unlimited Access"
              className={`flex items-center gap-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3 py-2.5 text-emerald-200 hover:bg-emerald-500/20 transition ${
                collapsed ? "justify-center px-0" : ""
              }`}
            >
              <InfinityIcon className="w-4 h-4 shrink-0 text-emerald-300" />
              {!collapsed && (
                <div className="min-w-0">
                  <div className="text-[11px] font-bold leading-tight text-white">Super Admin</div>
                  <div className="text-[10px] font-medium text-emerald-300 truncate">Unlimited Access</div>
                </div>
              )}
            </Link>
          ) : (
            <Link
              href="/settings?tab=billing"
              onClick={() => setMobileNavOpen(false)}
              title={`${creditBalance} credits left — Upgrade Plan`}
              className={`flex items-center justify-between gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-slate-200 hover:bg-white/10 transition ${
                collapsed ? "justify-center px-0" : ""
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <CreditCard className="w-4 h-4 shrink-0 text-blue-400" />
                {!collapsed && (
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold leading-tight text-white">
                      {getPlanConfig(user.activeOrg?.planTier).name} · {creditBalance} {creditBalance === 1 ? "credit" : "credits"}
                    </div>
                    <div className="text-[10px] font-medium text-blue-300 truncate">
                      Manage plan &amp; billing
                    </div>
                  </div>
                )}
              </div>
              {!collapsed && (
                <span className="shrink-0 rounded-full bg-[#2563EB] px-2.5 py-1 text-[10px] font-bold text-white">
                  Upgrade
                </span>
              )}
            </Link>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#F3F7FF]/60 antialiased font-sans">
      {/* Desktop Collapsible Left Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen z-30 transition-[width] duration-200 ${
          sidebarCollapsed ? "w-[68px]" : "w-60"
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full shadow-2xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Right Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Clean, Uncluttered Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-3 sm:px-6 flex items-center justify-between gap-3">
          {/* Left: Mobile Drawer Toggle + Org Switcher */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            {user.activeOrg && (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setOrgOpen((v) => !v);
                    setNotifOpen(false);
                    setUserMenuOpen(false);
                  }}
                  className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/80 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition cursor-pointer whitespace-nowrap"
                >
                  <div className="w-5 h-5 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px] shrink-0">
                    {user.activeOrg.name[0]?.toUpperCase() || "O"}
                  </div>
                  <span className="max-w-[130px] sm:max-w-[200px] truncate">
                    {user.activeOrg.name.replace(/\s*\([^)]*\)\s*$/, "")}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                </button>

                {orgOpen && (
                  <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden">
                    <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Organizations
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 font-semibold text-slate-600">
                        {user.organizations?.length || 1}
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto p-1.5">
                      {(user.organizations || []).map((org) => {
                        const isCurrent = org.id === user.activeOrg?.id;
                        return (
                          <button
                            key={org.id}
                            type="button"
                            onClick={() => switchOrg(org.id)}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition cursor-pointer ${
                              isCurrent
                                ? "bg-blue-50 font-bold text-blue-900 border border-blue-100"
                                : "text-slate-700 hover:bg-slate-50 font-medium"
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div
                                className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                                  isCurrent ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {org.name[0]?.toUpperCase()}
                              </div>
                              <span className="truncate">{org.name}</span>
                            </div>
                            <span className="text-[10px] uppercase font-bold text-slate-600 px-1.5 py-0.5 rounded bg-white border border-slate-200/70">
                              {org.role}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="p-1.5 bg-slate-50 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={createNewOrg}
                        className="w-full px-3 py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 text-xs font-semibold text-blue-700 flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Create New Workspace
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Center: Global Search Bar */}
          <form onSubmit={handleGlobalSearch} className="hidden md:flex flex-1 max-w-md min-w-0">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search agreements, signers, templates..."
                className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 bg-slate-50/70 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 transition"
              />
            </div>
          </form>

          {/* Right: Notification Bell + User Avatar Dropdown (Strictly visible everywhere) */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setOrgOpen(false);
                  setUserMenuOpen(false);
                }}
                className="relative p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 transition cursor-pointer"
                title="Activity Alerts"
                aria-label="Activity Alerts"
              >
                <Bell className="w-4 h-4 text-slate-600" />
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                    {unread}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      Recent Activity &amp; Signatures
                    </span>
                    {unread > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {events.length === 0 ? (
                      <div className="p-6 text-xs text-slate-500 text-center">
                        No activity yet. Signed contracts &amp; opens appear here.
                      </div>
                    ) : (
                      events.map((ev) => (
                        <Link
                          key={ev.id}
                          href={`/requests/${ev.request.id}`}
                          onClick={() => setNotifOpen(false)}
                          className={`block px-4 py-3 hover:bg-slate-50 transition ${
                            !ev.seenByAdmin ? "bg-blue-50/40" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] mb-0.5">
                            <span className="font-bold text-[#2563EB]">{ev.action}</span>
                            <span className="text-slate-400 text-[10px]">
                              {new Date(ev.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-slate-900 truncate">
                            {ev.request.title}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate mt-0.5">
                            {ev.details}
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div ref={userMenuRef} className="relative pl-2 border-l border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((v) => !v);
                  setNotifOpen(false);
                  setOrgOpen(false);
                }}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-xl px-1.5 py-1 hover:bg-slate-100 transition cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#0F172A] to-[#2563EB] text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                  {initials}
                </div>
                <div className="hidden sm:block text-left whitespace-nowrap">
                  <div className="text-xs font-bold text-slate-900 leading-tight max-w-[125px] truncate">
                    {user.name}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium leading-none mt-0.5 max-w-[125px] truncate">
                    {isAdmin ? "Super Admin" : user.title}
                  </div>
                </div>
                <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-slate-500 shrink-0" />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white shadow-2xl z-50 overflow-hidden"
                >
                  <div className="px-4 py-3.5 bg-gradient-to-br from-[#F3F7FF] to-white border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#0F172A] to-[#2563EB] text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">{user.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
                      </div>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                        {isAdmin ? "Super Admin" : user.role}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          isAdmin
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-blue-200 bg-blue-50 text-[#2563EB]"
                        }`}
                      >
                        {isAdmin ? "Unlimited Access" : getPlanConfig(user.activeOrg?.planTier).name}
                      </span>
                    </div>
                  </div>

                  <div className="p-1.5 text-xs font-medium text-slate-700 space-y-0.5">
                    <Link
                      href="/settings?tab=profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 hover:bg-blue-50 hover:text-[#2563EB] transition"
                    >
                      <User className="w-3.5 h-3.5" /> Account &amp; Profile
                    </Link>
                    <Link
                      href="/settings?tab=security"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 hover:bg-blue-50 hover:text-[#2563EB] transition"
                    >
                      <Lock className="w-3.5 h-3.5" /> Security &amp; Password (OTP)
                    </Link>
                    <Link
                      href="/settings?tab=notifications"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 hover:bg-blue-50 hover:text-[#2563EB] transition"
                    >
                      <Bell className="w-3.5 h-3.5" /> Notifications
                    </Link>
                    <Link
                      href="/settings?tab=billing"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 hover:bg-blue-50 hover:text-[#2563EB] transition"
                    >
                      <CreditCard className="w-3.5 h-3.5" /> Plan, Credits &amp; Billing
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 bg-blue-50/70 text-[#2563EB] hover:bg-blue-100 transition font-semibold"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Command Center
                      </Link>
                    )}
                  </div>

                  <div className="border-t border-slate-100 p-1.5">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main App Canvas */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
