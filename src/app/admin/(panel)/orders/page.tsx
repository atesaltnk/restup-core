import { updateOrderStatusAction } from "@/actions/admin";
import { getAdminOrdersData } from "@/lib/data";
import { requireAdminSession } from "@/lib/auth";
import { formatCurrency, formatDateTimeLabel } from "@/lib/utils";
import { ClipboardList, ShoppingBag } from "lucide-react";

export const dynamic = "force-dynamic";

const orderStatuses = ["pending", "preparing", "served", "cancelled"];

function StatusPill({ status }: { status: string }) {
  const cls = `admin-pill status-${status.toLowerCase().replace(/\s+/g, "-")}`;
  return <span className={cls}>{status}</span>;
}

function ServicePill({ type }: { type: string }) {
  const cls = `admin-pill type-${type.toLowerCase().replace(/\s+/g, "-")}`;
  return <span className={cls}>{type}</span>;
}

export default async function AdminOrdersPage() {
  const session = await requireAdminSession();
  const data = await getAdminOrdersData(session.restaurantId);

  if (!data) return null;

  const openOrders = data.orders.filter((order) =>
    ["pending", "preparing"].includes(order.status),
  ).length;

  const servedOrders = data.orders.filter((o) => o.status === "served").length;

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
              {data.orders.map((order) => {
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
