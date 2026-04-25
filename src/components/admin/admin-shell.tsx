"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  BarChart3,
  ChefHat,
  ClipboardList,
  FileText,
  LayoutGrid,
  LogOut,
  Package,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { logoutAdminAction } from "@/actions/admin";

type AdminShellProps = {
  restaurant: {
    name: string;
    slug: string;
  };
  adminName: string;
  databaseConfigured: boolean;
  children: ReactNode;
};

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutGrid, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList, exact: false },
  { href: "/admin/reservations", label: "Reservations", icon: UtensilsCrossed, exact: false },
  { href: "/admin/menu", label: "Menu", icon: ChefHat, exact: false },
  { href: "/admin/inventory", label: "Inventory", icon: Package, exact: false },
  { href: "/admin/staff", label: "Staff", icon: Users, exact: false },
  { href: "/admin/reports", label: "Reports", icon: BarChart3, exact: false },
  { href: "/admin/content", label: "Content", icon: FileText, exact: false },
];

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AdminShell({ restaurant, adminName, databaseConfigured, children }: AdminShellProps) {
  const pathname = usePathname();

  function isActive(item: (typeof navItems)[0]) {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  }

  const initials = getInitials(restaurant.name);
  const adminInitials = getInitials(adminName);

  return (
    <div className="admin-shell min-h-screen">
      <div className="grid min-h-screen min-w-0 lg:grid-cols-[220px_1fr]">

        {/* ── Sidebar ─────────────────────────────────── */}
        <aside
          className="min-w-0 flex flex-col"
          style={{ background: "var(--admin-sidebar-bg)" }}
        >
          {/* Logo */}
          <div className="flex items-center gap-3 px-5 py-5 border-b"
               style={{ borderColor: "var(--admin-sidebar-border)" }}>
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-white flex-shrink-0"
              style={{ background: "rgba(255,255,255,0.12)" }}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{restaurant.name}</p>
              <p className="text-xs truncate" style={{ color: "rgba(255,255,255,0.38)" }}>/{restaurant.slug}</p>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-4 space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`admin-nav-link ${active ? "is-active" : ""}`}
                >
                  <Icon className="nav-icon h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="px-3 py-4 border-t space-y-3"
               style={{ borderColor: "var(--admin-sidebar-border)" }}>
            {/* Admin info */}
            <div className="flex items-center gap-2.5 px-1">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white flex-shrink-0"
                style={{ background: "rgba(255,255,255,0.14)" }}
              >
                {adminInitials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{adminName}</p>
                <p className="text-xs truncate" style={{ color: "rgba(255,255,255,0.38)" }}>Admin</p>
              </div>
            </div>
            {/* Logout */}
            <form action={logoutAdminAction}>
              <button className="admin-logout admin-nav-link w-full justify-start gap-2 border-0 rounded-md px-2 py-2 text-sm">
                <LogOut className="h-4 w-4 opacity-60" />
                Sign out
              </button>
            </form>
          </div>
        </aside>

        {/* ── Main ─────────────────────────────────────── */}
        <div className="min-w-0 flex flex-col">
          <header className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur"
                  style={{ borderColor: "var(--admin-border)" }}>
            <div className="flex min-w-0 items-center justify-between gap-4 px-6 py-3.5">
              <div>
                <p className="text-sm font-bold" style={{ color: "var(--admin-text)" }}>Operations</p>
                <p className="text-xs" style={{ color: "var(--admin-muted)" }}>
                  Manage service, menu, stock, staff, and publishing.
                </p>
              </div>
              <div className="flex min-w-0 flex-shrink-0 flex-wrap items-center gap-2">
                <Link href="/" className="admin-action admin-action-secondary text-xs">
                  ↗ Public site
                </Link>
                <form action={logoutAdminAction}>
                  <button className="admin-action admin-action-secondary text-xs">
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </form>
                <span
                  className="admin-pill"
                  style={databaseConfigured
                    ? { background: "#d1fae5", borderColor: "#6ee7b7", color: "#065f46" }
                    : undefined}
                >
                  {databaseConfigured ? "● DB connected" : "Preview data"}
                </span>
              </div>
            </div>
          </header>

          {!databaseConfigured ? (
            <div className="break-words border-b px-6 py-2.5 text-sm"
                 style={{ background: "#fefce8", borderColor: "#fde047", color: "#713f12" }}>
              ⚠ Admin writes are disabled — connect <code className="font-mono text-xs">DATABASE_URL</code> to use real data.
            </div>
          ) : null}

          <div className="min-w-0 flex-1 px-6 py-7">{children}</div>
        </div>
      </div>
    </div>
  );
}
