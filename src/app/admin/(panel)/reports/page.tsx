import { upsertDailyReportAction } from "@/actions/admin";
import { SubmitButton } from "@/components/ui/submit-button";
import { getAdminReportsData } from "@/lib/data";
import { requireAdminSession } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils";
import { BarChart3, DollarSign, ShoppingBag, Users, Trash2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const session = await requireAdminSession();
  const data = await getAdminReportsData(session.restaurantId);

  if (!data) return null;

  const weekly = data.weeklySummary;
  const monthly = data.monthlySummary;

  const metricCards = [
    { label: "Weekly revenue", value: formatCurrency(weekly.revenue, data.restaurant.currency), icon: DollarSign, iconBg: "#dbeafe", iconColor: "#1e40af" },
    { label: "Weekly orders", value: String(weekly.orders), icon: ShoppingBag, iconBg: "#f5f3ff", iconColor: "#5b21b6" },
    { label: "Weekly covers", value: String(weekly.covers), icon: Users, iconBg: "#d1fae5", iconColor: "#065f46" },
    { label: "Weekly labor", value: formatCurrency(weekly.labor, data.restaurant.currency), icon: BarChart3, iconBg: "#fef3c7", iconColor: "#92400e" },
    { label: "Weekly waste", value: formatCurrency(weekly.waste, data.restaurant.currency), icon: Trash2, iconBg: "#fee2e2", iconColor: "#991b1b" },
  ];

  return (
    <div className="space-y-6">
      <section>
        <p className="eyebrow">Reports</p>
        <h1 className="admin-page-title mt-1.5">Daily reports</h1>
        <p className="admin-page-copy mt-1.5">
          Enter daily revenue, covers, labor, and waste for a reliable operating record.
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="admin-panel admin-metric-card p-4">
              <div className="admin-metric-icon mb-3" style={{ background: card.iconBg }}>
                <Icon className="h-4 w-4" style={{ color: card.iconColor }} />
              </div>
              <p className="text-xl font-bold" style={{ color: "var(--admin-text)" }}>{card.value}</p>
              <p className="mt-0.5 text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>{card.label}</p>
            </article>
          );
        })}
      </section>

      <section className="grid gap-5 xl:grid-cols-[0.72fr_1.28fr]">
        <article className="admin-panel p-5 self-start">
          <p className="eyebrow">Capture daily report</p>
          <form action={upsertDailyReportAction} className="mt-4 space-y-3">
            <input className="field" name="reportDate" type="date" />
            <div className="grid gap-3 md:grid-cols-2">
              <input className="field" name="revenue" type="number" step="0.01" placeholder="Revenue" />
              <input className="field" name="ordersCount" type="number" placeholder="Orders" />
              <input className="field" name="coversCount" type="number" placeholder="Covers" />
              <input className="field" name="laborCost" type="number" step="0.01" placeholder="Labor cost" />
              <input className="field md:col-span-2" name="wasteCost" type="number" step="0.01" placeholder="Waste cost" />
            </div>
            <textarea className="textarea" name="notes" placeholder="Daily notes, anomalies, events..." />
            <SubmitButton label="Save daily report" pendingLabel="Saving..." />
          </form>
        </article>

        <article className="admin-panel p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">History</p>
              <h2 className="mt-1 text-base font-bold" style={{ color: "var(--admin-text)" }}>
                Rolling report log
              </h2>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>
                Monthly revenue
              </p>
              <p className="mt-1 text-lg font-bold" style={{ color: "var(--admin-text)" }}>
                {formatCurrency(monthly.revenue, data.restaurant.currency)}
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {data.reports.map((report) => (
              <div key={report.id} className="admin-muted-panel p-3">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-sm font-bold" style={{ color: "var(--admin-text)" }}>{report.reportDate}</p>
                    <p className="mt-1 text-sm" style={{ color: "var(--admin-muted)" }}>{report.notes || "No notes."}</p>
                  </div>
                  <div className="flex gap-4 text-sm md:text-right">
                    <div>
                      <p className="text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>Revenue</p>
                      <p className="font-bold" style={{ color: "var(--admin-text)" }}>
                        {formatCurrency(report.revenue, data.restaurant.currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>Orders</p>
                      <p className="font-bold" style={{ color: "var(--admin-text)" }}>{report.ordersCount}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>Covers</p>
                      <p className="font-bold" style={{ color: "var(--admin-text)" }}>{report.coversCount}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
