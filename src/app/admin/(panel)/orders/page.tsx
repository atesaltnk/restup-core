import Link from "next/link";
import { updateOrderStatusAction } from "@/actions/admin";
import { getAdminOrdersData } from "@/lib/data";
import { requireAdminSession } from "@/lib/auth";
import { formatCurrency, formatDateTimeLabel } from "@/lib/utils";
import { ClipboardList, ShoppingBag } from "lucide-react";

export const dynamic = "force-dynamic";

const orderStatuses = ["pending", "preparing", "served", "cancelled"];
const filterOptions = ["all", ...orderStatuses] as const;
type FilterOption = (typeof filterOptions)[number];

function StatusPill({ status }: { status: string }) {
  const cls = `admin-pill status-${status.toLowerCase().replace(/\s+/g, "-")}`;
  return <span className={cls}>{status}</span>;
}

function ServicePill({ type }: { type: string }) {
  const cls = `admin-pill type-${type.toLowerCase().replace(/\s+/g, "-")}`;
  return <span className={cls}>{type}</span>;
}

function normalizeFilter(value: string | string[] | undefined): FilterOption {
  const candidate = Array.isArray(value) ? value[0] : value;
  return (filterOptions as readonly string[]).includes(candidate ?? "")
    ? (candidate as FilterOption)
    : "all";
}

function normalizeSearch(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw?.trim() ?? "";
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const session = await requireAdminSession();
  const params = await searchParams;
  const statusFilter = normalizeFilter(params.status);
  const searchTerm = normalizeSearch(params.q);
  const data = await getAdminOrdersData(session.restaurantId);

  if (!data) return null;

  const openOrders = data.orders.filter((order) =>
    ["pending", "preparing"].includes(order.status),
  ).length;

  const servedOrders = data.orders.filter((o) => o.status === "served").length;

  const filteredOrders = data.orders.filter((order) => {
    if (statusFilter !== "all" && order.status !== statusFilter) {
      return false;
    }
    if (!searchTerm) return true;
    const haystack = [
      order.orderNumber,
      order.customerName,
      order.customerPhone ?? "",
      order.customerEmail ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Orders</p>
          <h1 className="admin-page-title mt-1.5">Order queue</h1>
          <p className="admin-page-copy mt-1.5">
            Update kitchen status, check order contents, and keep service moving.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="admin-panel admin-metric-card px-4 py-3 flex items-center gap-3">
            <div className="admin-metric-icon" style={{ background: "#fef3c7" }}>
              <ClipboardList className="h-4 w-4" style={{ color: "#92400e" }} />
            </div>
            <div>
              <p className="text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>Open</p>
              <p className="text-xl font-bold" style={{ color: "var(--admin-text)" }}>{openOrders}</p>
            </div>
          </div>
          <div className="admin-panel admin-metric-card px-4 py-3 flex items-center gap-3">
            <div className="admin-metric-icon" style={{ background: "#d1fae5" }}>
              <ShoppingBag className="h-4 w-4" style={{ color: "#065f46" }} />
            </div>
            <div>
              <p className="text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>Served</p>
              <p className="text-xl font-bold" style={{ color: "var(--admin-text)" }}>{servedOrders}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="admin-panel p-4">
        <form className="flex flex-col gap-3 md:flex-row md:items-end" method="get">
          <label className="flex flex-1 flex-col gap-1">
            <span className="text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>
              Search
            </span>
            <input
              className="field"
              type="search"
              name="q"
              defaultValue={searchTerm}
              placeholder="Order #, name, phone, email"
            />
          </label>
          <label className="flex flex-col gap-1 md:w-48">
            <span className="text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>
              Status
            </span>
            <select className="select h-10" name="status" defaultValue={statusFilter}>
              {filterOptions.map((option) => (
                <option key={option} value={option}>
                  {option === "all" ? "All statuses" : option}
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            <button type="submit" className="admin-action">Apply</button>
            {statusFilter !== "all" || searchTerm ? (
              <Link href="/admin/orders" className="admin-action-secondary">Reset</Link>
            ) : null}
          </div>
        </form>
        <p className="mt-3 text-xs" style={{ color: "var(--admin-muted)" }}>
          Showing {filteredOrders.length} of {data.orders.length} orders.
        </p>
      </section>

      <section className="admin-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Service</th>
                <th>Status</th>
                <th>Total</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-sm py-8" style={{ color: "var(--admin-muted)" }}>
                    No orders match this filter.
                  </td>
                </tr>
              ) : null}
              {filteredOrders.map((order) => {
                const items = data.orderItems.filter(
                  (item) => item.orderId === order.id,
                );

                return (
                  <tr key={order.id}>
                    <td className="min-w-[140px]">
                      <p className="text-sm font-semibold">{order.orderNumber}</p>
                      <p className="mt-0.5 text-xs" style={{ color: "var(--admin-subtle)" }}>
                        {formatDateTimeLabel(order.placedAt)}
                      </p>
                    </td>
                    <td className="min-w-[160px]">
                      <p className="text-sm font-medium">{order.customerName}</p>
                      <p className="mt-0.5 text-xs" style={{ color: "var(--admin-subtle)" }}>
                        {order.customerPhone}
                      </p>
                    </td>
                    <td className="min-w-[200px]">
                      <div className="space-y-0.5">
                        {items.map((item) => (
                          <p key={item.id} className="text-sm" style={{ color: "var(--admin-text-soft)" }}>
                            <span className="font-semibold">{item.quantity}×</span> {item.itemName}
                          </p>
                        ))}
                      </div>
                      {order.notes ? (
                        <p className="mt-1.5 text-xs italic" style={{ color: "var(--admin-subtle)" }}>
                          &quot;{order.notes}&quot;
                        </p>
                      ) : null}
                    </td>
                    <td><ServicePill type={order.serviceType} /></td>
                    <td><StatusPill status={order.status} /></td>
                    <td className="text-sm font-semibold">
                      {formatCurrency(order.total, data.restaurant.currency)}
                    </td>
                    <td>
                      <form action={updateOrderStatusAction} className="flex min-w-[200px] gap-2">
                        <input type="hidden" name="orderId" value={order.id} />
                        <select className="select h-9 text-sm" name="status" defaultValue={order.status}>
                          {orderStatuses.map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                        <button type="submit" className="admin-action">Save</button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
