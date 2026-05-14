import {
  deleteAnnouncementAction,
  deleteBlogPostAction,
  deleteEventAction,
  upsertAnnouncementAction,
  upsertBlogPostAction,
  upsertEventAction,
} from "@/actions/admin";
import { SubmitButton } from "@/components/ui/submit-button";
import { getAdminContentData } from "@/lib/data";
import { requireAdminSession } from "@/lib/auth";
import { formatDateLabel, formatDateTimeLabel } from "@/lib/utils";
import { CalendarDays, FileText, Megaphone } from "lucide-react";

export const dynamic = "force-dynamic";

function toDatetimeLocal(value: Date | string | null | undefined) {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}

export default async function AdminContentPage() {
  const session = await requireAdminSession();
  const data = await getAdminContentData(session.restaurantId);

  if (!data) return null;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Content</p>
          <h1 className="admin-page-title mt-1.5">Publishing</h1>
          <p className="admin-page-copy mt-1.5">
            Create and edit site content — blog posts, announcements, and events.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="admin-panel px-3 py-2 flex items-center gap-2">
            <FileText className="h-3.5 w-3.5" style={{ color: "var(--admin-muted)" }} />
            <span className="text-xs font-bold" style={{ color: "var(--admin-text)" }}>{data.posts.length} posts</span>
          </div>
          <div className="admin-panel px-3 py-2 flex items-center gap-2">
            <Megaphone className="h-3.5 w-3.5" style={{ color: "var(--admin-muted)" }} />
            <span className="text-xs font-bold" style={{ color: "var(--admin-text)" }}>{data.announcements.length} announcements</span>
          </div>
          <div className="admin-panel px-3 py-2 flex items-center gap-2">
            <CalendarDays className="h-3.5 w-3.5" style={{ color: "var(--admin-muted)" }} />
            <span className="text-xs font-bold" style={{ color: "var(--admin-text)" }}>{data.events.length} events</span>
          </div>
        </div>
      </section>

      {/* ── Create forms ────────────────────────────── */}
      <section className="grid gap-5 xl:grid-cols-3">
        <article className="admin-panel p-5">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4" style={{ color: "#5b21b6" }} />
            <p className="eyebrow">New blog post</p>
          </div>
          <form action={upsertBlogPostAction} className="mt-4 space-y-3">
            <input className="field" name="title" placeholder="Title" required />
            <textarea className="textarea" name="excerpt" placeholder="Excerpt" rows={2} required />
            <textarea className="textarea" name="content" placeholder="Article body" rows={4} required />
            <input className="field" name="coverImage" placeholder="Cover image URL" required />
            <div className="grid gap-3 md:grid-cols-2">
              <input className="field" name="authorName" placeholder="Author" required />
              <input className="field" name="readTimeMinutes" type="number" placeholder="Read time (min)" defaultValue="4" />
            </div>
            <label className="admin-check">
              <input type="checkbox" name="isPublished" defaultChecked />
              Publish immediately
            </label>
            <SubmitButton label="Publish post" pendingLabel="Publishing..." />
          </form>
        </article>

        <article className="admin-panel p-5">
          <div className="flex items-center gap-2">
            <Megaphone className="h-4 w-4" style={{ color: "#1e40af" }} />
            <p className="eyebrow">New announcement</p>
          </div>
          <form action={upsertAnnouncementAction} className="mt-4 space-y-3">
            <input className="field" name="title" placeholder="Title" required />
            <textarea className="textarea" name="body" placeholder="Announcement body" rows={3} required />
            <div className="grid gap-3 md:grid-cols-2">
              <input className="field" name="tone" placeholder="Tone" defaultValue="info" />
              <input className="field" name="ctaLabel" placeholder="CTA label" />
            </div>
            <input className="field" name="ctaHref" placeholder="/reservation or /menu" />
            <div className="grid gap-3 md:grid-cols-2">
              <input className="field" name="startsAt" type="datetime-local" />
              <input className="field" name="endsAt" type="datetime-local" />
            </div>
            <label className="admin-check">
              <input type="checkbox" name="isPinned" />
              Pin announcement
            </label>
            <label className="admin-check">
              <input type="checkbox" name="isPublished" defaultChecked />
              Publish immediately
            </label>
            <SubmitButton label="Publish announcement" pendingLabel="Publishing..." />
          </form>
        </article>

        <article className="admin-panel p-5">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4" style={{ color: "#065f46" }} />
            <p className="eyebrow">New event</p>
          </div>
          <form action={upsertEventAction} className="mt-4 space-y-3">
            <input className="field" name="title" placeholder="Event title" required />
            <textarea className="textarea" name="excerpt" placeholder="Short teaser" rows={2} required />
            <textarea className="textarea" name="description" placeholder="Full description" rows={3} required />
            <input className="field" name="coverImage" placeholder="Cover image URL" required />
            <div className="grid gap-3 md:grid-cols-2">
              <input className="field" name="venue" placeholder="Venue" required />
              <input className="field" name="ticketLabel" placeholder="CTA label" />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input className="field" name="startsAt" type="datetime-local" required />
              <input className="field" name="endsAt" type="datetime-local" />
            </div>
            <input className="field" name="capacity" type="number" placeholder="Capacity" />
            <label className="admin-check">
              <input type="checkbox" name="isPublished" defaultChecked />
              Publish immediately
            </label>
            <SubmitButton label="Publish event" pendingLabel="Publishing..." />
          </form>
        </article>
      </section>

      {/* ── Existing content ─────────────────────────── */}
      <section className="grid gap-5 xl:grid-cols-3">
        <article className="admin-panel p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow">Published posts</p>
            <span className="admin-pill">{data.posts.length}</span>
          </div>
          <div className="mt-4 space-y-3">
            {data.posts.length === 0 ? (
              <p className="text-xs" style={{ color: "var(--admin-muted)" }}>
                No posts yet — publish your first article above.
              </p>
            ) : null}
            {data.posts.map((post) => (
              <div key={post.id} className="admin-muted-panel p-3">
                <p className="text-xs font-semibold" style={{ color: "var(--admin-subtle)" }}>
                  {formatDateLabel(post.publishedAt ?? post.createdAt)}
                </p>
                <h2 className="mt-1.5 text-sm font-bold" style={{ color: "var(--admin-text)" }}>{post.title}</h2>
                <p className="mt-1 text-xs leading-5" style={{ color: "var(--admin-muted)" }}>{post.excerpt}</p>
                <details className="mt-3">
                  <summary className="admin-action cursor-pointer">Edit</summary>
                  <form action={upsertBlogPostAction} className="mt-3 space-y-2">
                    <input type="hidden" name="id" value={post.id} />
                    <input className="field" name="title" defaultValue={post.title} required />
                    <textarea className="textarea" name="excerpt" rows={2} defaultValue={post.excerpt} required />
                    <textarea className="textarea" name="content" rows={4} defaultValue={post.content} required />
                    <input className="field" name="coverImage" defaultValue={post.coverImage} required />
                    <div className="grid gap-2 md:grid-cols-2">
                      <input className="field" name="authorName" defaultValue={post.authorName} required />
                      <input className="field" name="readTimeMinutes" type="number" defaultValue={post.readTimeMinutes} />
                    </div>
                    <label className="admin-check">
                      <input type="checkbox" name="isPublished" defaultChecked={post.isPublished} />
                      Published
                    </label>
                    <SubmitButton label="Save changes" pendingLabel="Saving..." />
                  </form>
                </details>
                <form action={deleteBlogPostAction} className="mt-2">
                  <input type="hidden" name="id" value={post.id} />
                  <button type="submit" className="admin-danger">Delete</button>
                </form>
              </div>
            ))}
          </div>
        </article>

        <article className="admin-panel p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow">Announcements</p>
            <span className="admin-pill">{data.announcements.length}</span>
          </div>
          <div className="mt-4 space-y-3">
            {data.announcements.length === 0 ? (
              <p className="text-xs" style={{ color: "var(--admin-muted)" }}>
                No announcements yet.
              </p>
            ) : null}
            {data.announcements.map((announcement) => (
              <div key={announcement.id} className="admin-muted-panel p-3">
                <h2 className="text-sm font-bold" style={{ color: "var(--admin-text)" }}>{announcement.title}</h2>
                <p className="mt-1 text-xs leading-5" style={{ color: "var(--admin-muted)" }}>{announcement.body}</p>
                <details className="mt-3">
                  <summary className="admin-action cursor-pointer">Edit</summary>
                  <form action={upsertAnnouncementAction} className="mt-3 space-y-2">
                    <input type="hidden" name="id" value={announcement.id} />
                    <input className="field" name="title" defaultValue={announcement.title} required />
                    <textarea className="textarea" name="body" rows={3} defaultValue={announcement.body} required />
                    <div className="grid gap-2 md:grid-cols-2">
                      <input className="field" name="tone" defaultValue={announcement.tone} />
                      <input className="field" name="ctaLabel" defaultValue={announcement.ctaLabel ?? ""} />
                    </div>
                    <input className="field" name="ctaHref" defaultValue={announcement.ctaHref ?? ""} />
                    <div className="grid gap-2 md:grid-cols-2">
                      <input className="field" name="startsAt" type="datetime-local" defaultValue={toDatetimeLocal(announcement.startsAt)} />
                      <input className="field" name="endsAt" type="datetime-local" defaultValue={toDatetimeLocal(announcement.endsAt)} />
                    </div>
                    <label className="admin-check">
                      <input type="checkbox" name="isPinned" defaultChecked={announcement.isPinned} />
                      Pin announcement
                    </label>
                    <label className="admin-check">
                      <input type="checkbox" name="isPublished" defaultChecked={announcement.isPublished} />
                      Published
                    </label>
                    <SubmitButton label="Save changes" pendingLabel="Saving..." />
                  </form>
                </details>
                <form action={deleteAnnouncementAction} className="mt-2">
                  <input type="hidden" name="id" value={announcement.id} />
                  <button type="submit" className="admin-danger">Delete</button>
                </form>
              </div>
            ))}
          </div>
        </article>

        <article className="admin-panel p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="eyebrow">Events</p>
            <span className="admin-pill">{data.events.length}</span>
          </div>
          <div className="mt-4 space-y-3">
            {data.events.length === 0 ? (
              <p className="text-xs" style={{ color: "var(--admin-muted)" }}>
                No events yet.
              </p>
            ) : null}
            {data.events.map((event) => (
              <div key={event.id} className="admin-muted-panel p-3">
                <p className="text-xs font-semibold" style={{ color: "var(--admin-subtle)" }}>
                  {formatDateTimeLabel(event.startsAt)}
                </p>
                <h2 className="mt-1.5 text-sm font-bold" style={{ color: "var(--admin-text)" }}>{event.title}</h2>
                <p className="mt-1 text-xs leading-5" style={{ color: "var(--admin-muted)" }}>{event.excerpt}</p>
                <details className="mt-3">
                  <summary className="admin-action cursor-pointer">Edit</summary>
                  <form action={upsertEventAction} className="mt-3 space-y-2">
                    <input type="hidden" name="id" value={event.id} />
                    <input className="field" name="title" defaultValue={event.title} required />
                    <textarea className="textarea" name="excerpt" rows={2} defaultValue={event.excerpt} required />
                    <textarea className="textarea" name="description" rows={3} defaultValue={event.description} required />
                    <input className="field" name="coverImage" defaultValue={event.coverImage} required />
                    <div className="grid gap-2 md:grid-cols-2">
                      <input className="field" name="venue" defaultValue={event.venue} required />
                      <input className="field" name="ticketLabel" defaultValue={event.ticketLabel ?? ""} />
                    </div>
                    <div className="grid gap-2 md:grid-cols-2">
                      <input className="field" name="startsAt" type="datetime-local" defaultValue={toDatetimeLocal(event.startsAt)} required />
                      <input className="field" name="endsAt" type="datetime-local" defaultValue={toDatetimeLocal(event.endsAt)} />
                    </div>
                    <input className="field" name="capacity" type="number" defaultValue={event.capacity ?? ""} />
                    <label className="admin-check">
                      <input type="checkbox" name="isPublished" defaultChecked={event.isPublished} />
                      Published
                    </label>
                    <SubmitButton label="Save changes" pendingLabel="Saving..." />
                  </form>
                </details>
                <form action={deleteEventAction} className="mt-2">
                  <input type="hidden" name="id" value={event.id} />
                  <button type="submit" className="admin-danger">Delete</button>
                </form>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
