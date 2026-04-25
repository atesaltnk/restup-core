import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { getAnnouncementsData } from "@/lib/data";
import { formatDateLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function AnnouncementsPage({ params }: PageProps) {
  const { slug } = await params;
  const pageData = await getAnnouncementsData(slug);

  if (!pageData) {
    return null;
  }

  return (
    <div className="container-shell space-y-8 py-12">
      <section className="public-panel rounded-[2.2rem] p-6 md:p-8">
        <Badge tone="warning">Announcements</Badge>
        <h1 className="mt-4 section-title text-white">
          Live service notices, launches, and room updates.
        </h1>
      </section>

      <div className="grid gap-4">
        {pageData.announcements.map((announcement) => (
          <article
            key={announcement.id}
            className="public-panel rounded-[1.8rem] p-6"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="max-w-3xl">
                <p className="eyebrow">{formatDateLabel(announcement.createdAt)}</p>
                <h2 className="mt-3 font-serif text-4xl text-white">
                  {announcement.title}
                </h2>
                <p className="mt-4 text-sm leading-7 text-white/64">
                  {announcement.body}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {announcement.isPinned ? <Badge tone="warning">Pinned</Badge> : null}
                {announcement.ctaLabel && announcement.ctaHref ? (
                  <Link
                    href={announcement.ctaHref}
                    className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/75 transition hover:border-[rgba(235,187,122,0.3)] hover:text-white"
                  >
                    {announcement.ctaLabel}
                  </Link>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
