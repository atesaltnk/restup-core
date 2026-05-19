import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getEventData } from "@/lib/data";
import {
  getLocaleFromSearchParams,
  publicCopy,
  translateContent,
  withLocale,
} from "@/lib/i18n";
import { formatDateTimeLabel } from "@/lib/utils";

export const revalidate = 60;

type PageProps = {
  params: Promise<{ slug: string; eventSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EventPage({ params, searchParams }: PageProps) {
  const { slug, eventSlug } = await params;
  const locale = getLocaleFromSearchParams(await searchParams);
  const copy = publicCopy[locale].events;
  const pageData = await getEventData(slug, eventSlug);

  if (!pageData) {
    return null;
  }

  const { event, relatedEvents } = pageData;

  return (
    <div className="container-shell space-y-8 py-12">
      <Link
        href={withLocale("/events", locale)}
        className="inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        {copy.back}
      </Link>

      <article className="public-panel overflow-hidden">
        <div className="relative h-[400px]">
          <Image src={event.coverImage} alt={translateContent(event.title, locale)} fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-7">
            <p className="eyebrow">{formatDateTimeLabel(event.startsAt)}</p>
            <h1 className="mt-3 font-serif text-5xl leading-tight text-white">
              {translateContent(event.title, locale)}
            </h1>
          </div>
        </div>
        <div className="grid gap-8 p-7 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="eyebrow">{copy.venue}</p>
            <p className="mt-3 font-serif text-3xl text-white">{event.venue}</p>
            <p className="mt-4 text-sm leading-7 text-white/62">
              {copy.capacity} {event.capacity ?? copy.limited} · {event.ticketLabel ?? copy.reservationRequired}
            </p>
          </div>
          <div>
            <p className="text-base leading-8 text-white/78">
              {translateContent(event.description, locale)}
            </p>
          </div>
        </div>
      </article>

      {relatedEvents.length > 0 ? (
        <section className="grid gap-4 md:grid-cols-2">
          {relatedEvents.map((entry) => (
            <Link
              key={entry.id}
              href={withLocale(`/events/${entry.slug}`, locale)}
              className="public-panel card-hover p-6"
            >
              <p className="eyebrow">{formatDateTimeLabel(entry.startsAt)}</p>
              <h2 className="mt-3 font-serif text-3xl text-white">
                {translateContent(entry.title, locale)}
              </h2>
              <p className="mt-3 text-sm leading-7 text-white/62">
                {translateContent(entry.excerpt, locale)}
              </p>
            </Link>
          ))}
        </section>
      ) : null}
    </div>
  );
}
