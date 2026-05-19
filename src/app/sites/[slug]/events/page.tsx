import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { getEventsData } from "@/lib/data";
import {
  getLocaleFromSearchParams,
  publicCopy,
  translateContent,
  withLocale,
} from "@/lib/i18n";
import { formatDateTimeLabel } from "@/lib/utils";

export const revalidate = 60;

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EventsPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const locale = getLocaleFromSearchParams(await searchParams);
  const copy = publicCopy[locale].events;
  const pageData = await getEventsData(slug);

  if (!pageData) {
    return null;
  }

  return (
    <div className="container-shell space-y-8 py-12">
      <section className="public-panel p-6 md:p-8">
        <Badge tone="warning">{copy.badge}</Badge>
        <h1 className="mt-4 section-title text-white">{copy.title}</h1>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {pageData.events.map((event) => (
          <Link
            key={event.id}
            href={withLocale(`/events/${event.slug}`, locale)}
            className="public-panel card-hover overflow-hidden"
          >
            <div className="relative h-64">
              <Image src={event.coverImage} alt={translateContent(event.title, locale)} fill className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            </div>
            <div className="space-y-3 p-6">
              <p className="eyebrow">{formatDateTimeLabel(event.startsAt)}</p>
              <h2 className="font-serif text-3xl leading-snug text-white">
                {translateContent(event.title, locale)}
              </h2>
              <p className="text-sm leading-7 text-white/64">
                {translateContent(event.excerpt, locale)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
