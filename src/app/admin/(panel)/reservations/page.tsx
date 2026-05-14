import Link from "next/link";
import { updateReservationStatusAction } from "@/actions/admin";
import { getAdminReservationsData } from "@/lib/data";
import { requireAdminSession } from "@/lib/auth";
import { formatDateTimeLabel } from "@/lib/utils";
import { CalendarCheck2, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

const reservationStatuses = ["pending", "confirmed", "seated", "cancelled"];
const filterOptions = ["all", ...reservationStatuses] as const;
type FilterOption = (typeof filterOptions)[number];

function StatusPill({ status }: { status: string }) {
  const cls = `admin-pill status-${status.toLowerCase().replace(/\s+/g, "-")}`;
  return <span className={cls}>{status}</span>;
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

export default async function AdminReservationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const session = await requireAdminSession();
  const params = await searchParams;
  const statusFilter = normalizeFilter(params.status);
  const searchTerm = normalizeSearch(params.q);
  const data = await getAdminReservationsData(session.restaurantId);

  if (!data) return null;

  const pendingCount = data.reservations.filter(
    (r) => r.status === "pending",
  ).length;
  const confirmedCount = data.reservations.filter(
    (r) => r.status === "confirmed",
  ).length;

  const filtered = data.reservations.filter((reservation) => {
    if (statusFilter !== "all" && reservation.status !== statusFilter) {
      return false;
    }
    if (!searchTerm) return true;
    const haystack = [
      reservation.guestName,
      reservation.guestPhone ?? "",
      reservation.guestEmail ?? "",
      reservation.notes ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(searchTerm.toLowerCase());
  });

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
              placeholder="Guest name, phone, email"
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
              <Link href="/admin/reservations" className="admin-action-secondary">Reset</Link>
            ) : null}
          </div>
        </form>
        <p className="mt-3 text-xs" style={{ color: "var(--admin-muted)" }}>
          Showing {filtered.length} of {data.reservations.length} reservations.
        </p>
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
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-sm py-8" style={{ color: "var(--admin-muted)" }}>
                    No reservations match this filter.
                  </td>
                </tr>
              ) : null}
              {filtered.map((reservation) => (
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
