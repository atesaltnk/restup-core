import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  CalendarCheck2,
  ClipboardList,
  DollarSign,
  Users,
} from "lucide-react";
import { getAdminDashboardData } from "@/lib/data";
import { requireAdminSession } from "@/lib/auth";
import { formatCurrency, formatDateTimeLabel, formatRelativeTime } from "@/lib/utils";
import { SalesChart } from "@/components/admin/sales-chart";

export const dynamic = "force-dynamic";

function StatusPill({ status }: { status: string }) {
  const cls = `admin-pill status-${status.toLowerCase().replace(/\s+/g, "-")}`;
  return <span className={cls}>{status}</span>;
}

export default async function AdminOverviewPage() {
  const session = await requireAdminSession();
  const data = await getAdminDashboardData(session.restaurantId);

  if (!data) return null;

  const metricCards = [
    {
      label: "Revenue",
      value: formatCurrency(data.metrics.revenue, data.restaurant.currency),
      detail: "Total captured",
      icon: DollarSign,
      iconBg: "#dbeafe",
      iconColor: "#1e40af",
    },
    {
      label: "Orders",
      value: String(data.metrics.orders),
      detail: "All time",
      icon: ClipboardList,
      iconBg: "#f5f3ff",
      iconColor: "#5b21b6",
    },
    {
      label: "Reservations today",
      value: String(data.metrics.activeTables),
      detail: "Today's bookings",
      icon: CalendarCheck2,
      iconBg: "#d1fae5",
      iconColor: "#065f46",
    },
    {
      label: "Staff on duty",
      value: String(data.metrics.staffOnDuty),
      detail: "Checked roster",
      icon: Users,
      iconBg: "#fef3c7",
      iconColor: "#92400e",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="admin-page-title mt-1.5">{data.restaurant.name}</h1>
          <p className="admin-page-copy mt-1.5 max-w-xl">
            Daily control centre — orders, bookings, stock alerts, and sales at a glance.
          </p>
        </div>
        <Link href="/admin/reports" className="admin-action admin-action-secondary self-start lg:self-auto">
          <BarChart3 className="h-3.5 w-3.5" />
          Add daily report
        </Link>
      </section>

      {/* Metric cards */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="admin-panel admin-metric-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div
                  className="admin-metric-icon"
                  style={{ background: card.iconBg }}
                >
                  <Icon className="h-5 w-5" style={{ color: card.iconColor }} />
                </div>
              </div>
              <p className="mt-4 text-2xl font-bold tracking-tight" style={{ color: "var(--admin-text)" }}>
                {card.value}
              </p>
              <p className="mt-0.5 text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>
                {card.label}
              </p>
              <p className="mt-0.5 text-xs" style={{ color: "var(--admin-subtle)" }}>{card.detail}</p>
            </article>
          );
        })}
      </section>

      {/* Sales chart + Alerts */}
      <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <article className="admin-panel p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Revenue</p>
              <h2 className="mt-1 text-base font-bold" style={{ color: "var(--admin-text)" }}>
                Last 7 service days
              </h2>
            </div>
            <Link
              href="/admin/reports"
              className="flex items-center gap-1 text-xs font-semibold"
              style={{ color: "var(--admin-muted)" }}
            >
              Full reports <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="mt-4">
            <SalesChart currency={data.restaurant.currency} data={data.salesTrend} />
          </div>
        </article>

        <article className="admin-panel p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Alerts</p>
              <h2 className="mt-1 text-base font-bold" style={{ color: "var(--admin-text)" }}>
                Needs attention
              </h2>
            </div>
            <Link
              href="/admin/inventory"
              className="flex items-center gap-1 text-xs font-semibold"
              style={{ color: "var(--admin-muted)" }}
            >
              Inventory <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="mt-4 space-y-2">
            {data.alerts.length === 0 ? (
              <p className="rounded-lg border p-3 text-sm"
                 style={{ background: "#f0fdf4", borderColor: "#bbf7d0", color: "#166534" }}>
                ✓ No stock or service alerts right now.
              </p>
            ) : (
              data.alerts.map((alert) => (
                <div key={alert.id} className="rounded-lg border p-3"
                     style={{ background: "#fefce8", borderColor: "#fde047" }}>
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" style={{ color: "#a16207" }} />
                    <div>
                      <p className="text-sm font-semibold" style={{ color: "#713f12" }}>
                        {alert.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-5" style={{ color: "#92400e" }}>
                        {alert.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </article>
      </section>

      {/* Recent orders + Reservations */}
      <section className="grid gap-5 xl:grid-cols-2">
        <article className="admin-panel overflow-hidden">
          <div className="flex items-center justify-between border-b px-5 py-3.5"
               style={{ borderColor: "var(--admin-border)" }}>
            <h2 className="text-sm font-bold" style={{ color: "var(--admin-text)" }}>Recent orders</h2>
            <Link href="/admin/orders"
                  className="flex items-center gap-1 text-xs font-semibold"
                  style={{ color: "var(--admin-muted)" }}>
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Guest</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.slice(0, 6).map((order) => (
                  <tr key={order.id}>
                    <td>
                      <p className="text-sm font-semibold">{order.orderNumber}</p>
                      <p className="text-xs" style={{ color: "var(--admin-subtle)" }}>
                        {formatRelativeTime(order.placedAt)}
                      </p>
                    </td>
                    <td className="text-sm">{order.customerName}</td>
                    <td><StatusPill status={order.status} /></td>
                    <td className="text-sm font-semibold">
                      {formatCurrency(order.total, data.restaurant.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="admin-panel overflow-hidden">
          <div className="flex items-center justify-between border-b px-5 py-3.5"
               style={{ borderColor: "var(--admin-border)" }}>
            <h2 className="text-sm font-bold" style={{ color: "var(--admin-text)" }}>
              Upcoming reservations
            </h2>
            <Link href="/admin/reservations"
                  className="flex items-center gap-1 text-xs font-semibold"
                  style={{ color: "var(--admin-muted)" }}>
              View all <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Guest</th>
                  <th>Time</th>
                  <th>Party</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recentReservations.slice(0, 6).map((r) => (
                  <tr key={r.id}>
                    <td className="text-sm font-medium">{r.guestName}</td>
                    <td className="text-xs" style={{ color: "var(--admin-text-soft)" }}>
                      {formatDateTimeLabel(r.reservationAt)}
                    </td>
                    <td className="text-sm font-semibold">{r.partySize}</td>
                    <td><StatusPill status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>

      {/* Top selling */}
      <section className="admin-panel overflow-hidden">
        <div className="border-b px-5 py-3.5" style={{ borderColor: "var(--admin-border)" }}>
          <h2 className="text-sm font-bold" style={{ color: "var(--admin-text)" }}>Top selling items</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Quantity</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {data.topSelling.map((item, i) => (
                <tr key={item.name}>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold flex-shrink-0"
                            style={{ background: i === 0 ? "#fef3c7" : "#f3f4f6", color: i === 0 ? "#92400e" : "#6b7280" }}>
                        {i + 1}
                      </span>
                      <span className="text-sm font-semibold">{item.name}</span>
                    </div>
                  </td>
                  <td className="text-sm">{item.quantity}</td>
                  <td className="text-sm font-semibold">
                    {formatCurrency(item.revenue, data.restaurant.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
