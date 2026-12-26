"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Files,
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
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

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
    activeOrg?: { id: string; name: string; plan: string } | null;
    organizations?: OrgSummary[];
  };
  children: React.ReactNode;
}

export default function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [notifOpen, setNotifOpen] = useState(false);
  const [orgOpen, setOrgOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [events, setEvents] = useState<NotificationEvent[]>([]);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setUserMenuOpen(false);
        setOrgOpen(false);
        setNotifOpen(false);
        setMobileNavOpen(false);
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

  const navItems = [
    { href: "/dashboard", label: "Agreements", icon: LayoutDashboard },
    { href: "/templates", label: "Templates", icon: Files },
    { href: "/requests/new", label: "Send", icon: Send },
    { href: "/drive", label: "Cloud Drive", icon: HardDrive },
    { href: "/editor", label: "PDF Editor", icon: FileEdit },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  // Get user avatar initials
  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "US";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/70 antialiased font-sans">
      {/* Top Navbar */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 transition-all shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Left: Brand + Workspace Switcher */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
            {/* Hamburger for tablet & mobile (< 1024px) */}
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen((v) => !v);
                setNotifOpen(false);
                setOrgOpen(false);
                setUserMenuOpen(false);
              }}
              aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileNavOpen}
              className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            {/* Logo */}
            <Link href="/dashboard" className="flex items-center group shrink-0 whitespace-nowrap">
              <BrandLogo
                size={34}
                wordmarkClassName="text-[15px] hidden sm:inline-flex"
                showTagline
                tagline="Workspace Platform"
                variant="monogram"
              />
            </Link>

            <div className="h-5 w-px bg-slate-200 hidden sm:block shrink-0" />

            {/* Workspace Switcher */}
            {user.activeOrg && (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setOrgOpen((v) => !v)}
                  className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1.5 rounded-xl border border-slate-200/90 bg-slate-50/80 hover:bg-slate-100/90 hover:border-slate-300 text-xs font-semibold text-slate-800 transition-all cursor-pointer shadow-2xs whitespace-nowrap"
                >
                  <div className="w-5 h-5 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px] shrink-0">
                    {user.activeOrg.name[0]?.toUpperCase() || "O"}
                  </div>
                  <span className="hidden sm:inline max-w-[120px] xl:max-w-[160px] truncate text-slate-800 font-semibold">
                    {user.activeOrg.name.replace(/\s*\([^)]*\)\s*$/, "")}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                </button>

                {orgOpen && (
                  <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden animate-in fade-in slide-in-from-top-1">
                    <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Organizations &amp; Workspaces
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
                                ? "bg-blue-50/90 font-bold text-blue-900 border border-blue-100"
                                : "text-slate-700 hover:bg-slate-50 font-medium"
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div
                                className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                                  isCurrent
                                    ? "bg-blue-600 text-white"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {org.name[0]?.toUpperCase()}
                              </div>
                              <span className="truncate">{org.name}</span>
                            </div>
                            <span className="text-[10px] uppercase font-bold text-slate-600 px-1.5 py-0.5 rounded bg-white/80 border border-slate-200/60">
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
                        className="w-full px-3 py-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-200 text-xs font-semibold text-blue-700 flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Create New Workspace
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Super Admin Command Center Pill */}
            {user.role === "SUPER_ADMIN" && (
              <Link
                href="/admin"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs whitespace-nowrap shrink-0 border ${
                  pathname.startsWith("/admin")
                    ? "bg-[#0B57FF] text-white border-[#0B57FF]"
                    : "bg-blue-50 hover:bg-blue-100 text-[#0B57FF] border-blue-200"
                }`}
                title="Super Admin Platform Command Center"
              >
                <Sparkles className={`w-3.5 h-3.5 shrink-0 ${pathname.startsWith("/admin") ? "text-white" : "text-[#0B57FF]"}`} />
                <span className="hidden 2xl:inline">Command Center</span>
                <span className="2xl:hidden">Admin</span>
              </Link>
            )}
          </div>

          {/* Center: Desktop Navigation Tabs (LG+ shrinkable/scrollable so right controls never clip) */}
          <nav
            aria-label="Workspace navigation"
            className="hidden lg:flex items-center justify-center gap-1 min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <div className="inline-flex items-center gap-1 bg-slate-100/80 p-1 rounded-2xl border border-slate-200/60 shadow-inner">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard" ||
                      (pathname.startsWith("/requests/") &&
                        pathname !== "/requests/new")
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[13px] font-medium whitespace-nowrap shrink-0 transition-all ${
                      active
                        ? "bg-white text-slate-950 shadow-xs border border-slate-200/80 font-semibold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? "text-blue-600" : "text-slate-500"}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Right: Notifications & User Profile */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 rounded-xl border border-slate-200 hover:bg-slate-100/80 text-slate-700 transition cursor-pointer"
                title="Activity Alerts"
              >
                <Bell className="w-4 h-4 text-slate-600" />
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                    {unread}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden animate-in fade-in slide-in-from-top-1">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      Recent Activity &amp; Signatures
                    </span>
                    {unread > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {events.length === 0 ? (
                      <div className="p-6 text-xs text-slate-600 text-center">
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
                            <span className="font-bold text-blue-700">
                              {ev.action}
                            </span>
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

            {/* Interactive User Account Dropdown */}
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
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-slate-900 to-[#2563EB] text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                  {initials}
                </div>
                <div className="hidden md:block text-left whitespace-nowrap">
                  <div className="text-xs font-bold text-slate-900 leading-tight max-w-[125px] truncate">
                    {user.name}
                  </div>
                  <div className="text-[10px] text-slate-600 font-medium leading-none mt-0.5 max-w-[125px] truncate">
                    {user.role === "SUPER_ADMIN" ? "Super Admin" : user.title}
                  </div>
                </div>
                <ChevronDown className="hidden md:block w-3.5 h-3.5 text-slate-500 shrink-0" />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white shadow-2xl z-50 overflow-hidden"
                >
                  <div className="px-4 py-3.5 bg-gradient-to-br from-[#F3F7FF] to-white border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-slate-900 to-[#2563EB] text-white font-bold text-xs flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-900 truncate">{user.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
                      </div>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                        {user.role === "SUPER_ADMIN" ? "Super Admin" : user.role}
                      </span>
                      <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-[#2563EB]">
                        {user.role === "SUPER_ADMIN" ? "All Access" : "Personal"}
                      </span>
                    </div>
                  </div>

                  <div className="p-1.5 text-xs font-semibold text-slate-700 space-y-0.5">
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
                    {user.role === "SUPER_ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 bg-blue-50/70 text-[#2563EB] hover:bg-blue-100 transition font-bold"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Command Center
                      </Link>
                    )}
                  </div>

                  <div className="border-t border-slate-100 p-1.5">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Collapsible Drawer (< 1024px) */}
        {mobileNavOpen && (
          <nav
            aria-label="Mobile workspace navigation"
            className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 shadow-lg space-y-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard" ||
                    (pathname.startsWith("/requests/") && pathname !== "/requests/new")
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    active
                      ? "bg-blue-50 text-[#2563EB] font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#2563EB]" : "text-slate-500"}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            {user.role === "SUPER_ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-[#2563EB] bg-blue-50/70 hover:bg-blue-100 transition"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Command Center</span>
              </Link>
            )}
          </nav>
        )}
      </header>

      {/* Main App Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
