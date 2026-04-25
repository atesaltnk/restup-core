import {
  deleteStaffAction,
  markAttendanceAction,
  upsertStaffAction,
} from "@/actions/admin";
import { SubmitButton } from "@/components/ui/submit-button";
import { getAdminStaffData } from "@/lib/data";
import { requireAdminSession } from "@/lib/auth";
import { formatDateTimeLabel } from "@/lib/utils";
import { Users } from "lucide-react";

export const dynamic = "force-dynamic";

function StatusPill({ status }: { status: string }) {
  const cls = `admin-pill status-${status.toLowerCase().replace(/\s+/g, "-")}`;
  return <span className={cls}>{status}</span>;
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function AdminStaffPage() {
  const session = await requireAdminSession();
  const data = await getAdminStaffData(session.restaurantId);

  if (!data) return null;

  const onDutyCount = data.staff.filter((m) => m.isOnDuty).length;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Staff</p>
          <h1 className="admin-page-title mt-1.5">Team &amp; attendance</h1>
          <p className="admin-page-copy mt-1.5">
            Maintain roster details, duty status, and shift logs.
          </p>
        </div>
        <div className="admin-panel admin-metric-card px-4 py-3 flex items-center gap-3">
          <div className="admin-metric-icon" style={{ background: "#d1fae5" }}>
            <Users className="h-4 w-4" style={{ color: "#065f46" }} />
          </div>
          <div>
            <p className="text-xs font-semibold" style={{ color: "var(--admin-muted)" }}>On duty</p>
            <p className="text-xl font-bold" style={{ color: "var(--admin-text)" }}>
              {onDutyCount} / {data.staff.length}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[0.72fr_1.28fr]">
        <article className="admin-panel p-5 self-start">
          <p className="eyebrow">Add team member</p>
          <form action={upsertStaffAction} className="mt-4 space-y-3">
            <input className="field" name="fullName" placeholder="Full name" />
            <div className="grid gap-3 md:grid-cols-2">
              <input className="field" name="email" placeholder="Email" type="email" />
              <input className="field" name="phone" placeholder="Phone" />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input className="field" name="role" placeholder="Role" />
              <input className="field" name="shiftLabel" placeholder="Shift" />
            </div>
            <div className="grid gap-3 md:grid-cols-[1fr_auto]">
              <input className="field" name="hourlyRate" type="number" step="0.01" placeholder="Hourly rate" />
              <label className="admin-check">
                <input type="checkbox" name="isOnDuty" />
                On duty
              </label>
            </div>
            <SubmitButton label="Save team member" pendingLabel="Saving..." />
          </form>
        </article>

        <article className="admin-panel p-5">
          <p className="eyebrow">Team roster</p>
          <div className="mt-4 space-y-3">
            {data.staff.map((member) => (
              <div key={member.id} className="admin-muted-panel p-3">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold flex-shrink-0"
                       style={{ background: member.isOnDuty ? "#d1fae5" : "#f3f4f6", color: member.isOnDuty ? "#065f46" : "#6b7280" }}>
                    {getInitials(member.fullName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold" style={{ color: "var(--admin-text)" }}>{member.fullName}</p>
                    <p className="text-xs" style={{ color: "var(--admin-muted)" }}>{member.role} · {member.shiftLabel}</p>
                  </div>
                  {member.isOnDuty ? (
                    <span className="admin-pill status-on-duty">On duty</span>
                  ) : (
                    <span className="admin-pill">Off duty</span>
                  )}
                </div>
                <form action={upsertStaffAction}>
                  <input type="hidden" name="id" value={member.id} />
                  <div className="grid gap-3 md:grid-cols-2">
                    <input className="field" name="fullName" defaultValue={member.fullName} />
                    <input className="field" name="email" type="email" defaultValue={member.email} />
                  </div>
                  <div className="mt-3 grid gap-3 md:grid-cols-3">
                    <input className="field" name="phone" defaultValue={member.phone ?? ""} />
                    <input className="field" name="role" defaultValue={member.role} />
                    <input className="field" name="shiftLabel" defaultValue={member.shiftLabel} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <input className="field max-w-[160px]" name="hourlyRate" type="number" step="0.01" defaultValue={member.hourlyRate ?? ""} />
                    <label className="admin-check">
                      <input type="checkbox" name="isOnDuty" defaultChecked={member.isOnDuty} />
                      On duty
                    </label>
                    <button type="submit" className="admin-action">Save</button>
                  </div>
                </form>
                <form action={deleteStaffAction} className="mt-2">
                  <input type="hidden" name="id" value={member.id} />
                  <button type="submit" className="admin-danger">Delete</button>
                </form>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-5 xl:grid-cols-[0.72fr_1.28fr]">
        <article className="admin-panel p-5 self-start">
          <p className="eyebrow">Log attendance</p>
          <form action={markAttendanceAction} className="mt-4 space-y-3">
            <select className="select" name="staffId">
              {data.staff.map((member) => (
                <option key={member.id} value={member.id}>{member.fullName}</option>
              ))}
            </select>
            <div className="grid gap-3 md:grid-cols-2">
              <input className="field" name="shiftDate" type="date" />
              <select className="select" name="status">
                <option value="clocked-in">Clocked in</option>
                <option value="clocked-out">Clocked out</option>
                <option value="late">Late</option>
                <option value="off">Off</option>
              </select>
            </div>
            <textarea className="textarea" name="notes" placeholder="Shift notes..." />
            <SubmitButton label="Log attendance" pendingLabel="Logging..." />
          </form>
        </article>

        <article className="admin-panel p-5">
          <p className="eyebrow">Recent attendance</p>
          <div className="mt-4 space-y-3">
            {data.attendance.map((entry) => {
              const member = data.staff.find((s) => s.id === entry.staffId);
              return (
                <div key={entry.id} className="admin-muted-panel p-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold flex-shrink-0"
                           style={{ background: "#f3f4f6", color: "#6b7280" }}>
                        {member ? getInitials(member.fullName) : "?"}
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: "var(--admin-text)" }}>
                          {member?.fullName ?? "Team member"}
                        </p>
                        <StatusPill status={entry.status} />
                      </div>
                    </div>
                    <p className="text-xs" style={{ color: "var(--admin-subtle)" }}>
                      {entry.clockIn ? formatDateTimeLabel(entry.clockIn) : entry.shiftDate}
                    </p>
                  </div>
                  {entry.notes ? (
                    <p className="mt-2 text-sm" style={{ color: "var(--admin-muted)" }}>
                      {entry.notes}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </article>
      </section>
    </div>
  );
}
