import { updateReservationStatusAction } from "@/actions/admin";
import { getAdminReservationsData } from "@/lib/data";
import { requireAdminSession } from "@/lib/auth";
import { formatDateTimeLabel } from "@/lib/utils";
import { CalendarCheck2, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

const reservationStatuses = ["pending", "confirmed", "seated", "cancelled"];

function StatusPill({ status }: { status: string }) {
  const cls = `admin-pill status-${status.toLowerCase().replace(/\s+/g, "-")}`;
  return <span className={cls}>{status}</span>;
}

export default async function AdminReservationsPage() {
  const session = await requireAdminSession();
  const data = await getAdminReservationsData(session.restaurantId);

  if (!data) return null;

  const pendingCount = data.reservations.filter(
    (r) => r.status === "pending",
  ).length;
  const confirmedCount = data.reservations.filter(
    (r) => r.status === "confirmed",
  ).length;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Reservations</p>
          <h1 className="admin-page-title mt-1.5">Booking pipeline</h1>
          <p className="admin-page-copy mt-1.5">
            Confirm requests, seat guests, and keep notes visible for service.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="admin-panel admin-metric-card px-4 py-3 flex items-center gap-3">
            <div className="admin-metric-icon" style={{ background: "#fef3c7" }}>
              <Clock className="h-4 w-4" style={{ color: "#92400e" }} />
            </div>
            <div>
              <p className="text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>Pending</p>
              <p className="text-xl font-bold" style={{ color: "var(--admin-text)" }}>{pendingCount}</p>
            </div>
          </div>
          <div className="admin-panel admin-metric-card px-4 py-3 flex items-center gap-3">
            <div className="admin-metric-icon" style={{ background: "#dbeafe" }}>
              <CalendarCheck2 className="h-4 w-4" style={{ color: "#1e40af" }} />
            </div>
            <div>
              <p className="text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>Confirmed</p>
              <p className="text-xl font-bold" style={{ color: "var(--admin-text)" }}>{confirmedCount}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="admin-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Time</th>
                <th>Party</th>
                <th>Preference</th>
                <th>Notes</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {data.reservations.map((reservation) => (
                <tr key={reservation.id}>
                  <td className="min-w-[160px]">
                    <p className="text-sm font-semibold">{reservation.guestName}</p>
                    <p className="mt-0.5 text-xs" style={{ color: "var(--admin-subtle)" }}>
                      {reservation.guestPhone}
                    </p>
                    <p className="text-xs" style={{ color: "var(--admin-subtle)" }}>
                      {reservation.guestEmail}
                    </p>
                  </td>
                  <td className="min-w-[150px] text-sm" style={{ color: "var(--admin-text-soft)" }}>
                    {formatDateTimeLabel(reservation.reservationAt)}
                  </td>
                  <td>
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold"
                          style={{ background: "#f3f4f6", color: "var(--admin-text)" }}>
                      {reservation.partySize}
                    </span>
                  </td>
                  <td className="text-sm" style={{ color: "var(--admin-text-soft)" }}>
                    {reservation.seatingPreference ?? "Any"}
                  </td>
                  <td className="min-w-[200px] text-sm" style={{ color: "var(--admin-muted)" }}>
                    {reservation.notes || "—"}
                  </td>
                  <td><StatusPill status={reservation.status} /></td>
                  <td>
                    <form action={updateReservationStatusAction} className="flex min-w-[200px] gap-2">
                      <input type="hidden" name="reservationId" value={reservation.id} />
                      <select className="select h-9 text-sm" name="status" defaultValue={reservation.status}>
                        {reservationStatuses.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                      <button type="submit" className="admin-action">Save</button>
                    </form>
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
