import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getEventData } from "@/lib/data";
import { formatDateTimeLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string; eventSlug: string }>;
};

export default async function EventPage({ params }: PageProps) {
  const { slug, eventSlug } = await params;
  const pageData = await getEventData(slug, eventSlug);

  if (!pageData) {
    return null;
  }

  const { event, relatedEvents } = pageData;

  return (
    <div className="container-shell space-y-8 py-12">
      <Link
        href="/events"
        className="inline-flex items-center gap-2 text-sm text-white/62 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to events
      </Link>

      <article className="public-panel overflow-hidden rounded-[2.4rem]">
        <div className="relative h-[440px]">
          <Image src={event.coverImage} alt={event.title} fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-7">
            <p className="eyebrow">{formatDateTimeLabel(event.startsAt)}</p>
            <h1 className="mt-4 font-serif text-6xl leading-none text-white">
              {event.title}
            </h1>
          </div>
        </div>
        <div className="grid gap-8 p-7 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-white/35">
              Venue
            </p>
            <p className="mt-3 font-serif text-4xl text-white">{event.venue}</p>
            <p className="mt-5 text-sm leading-7 text-white/62">
              Capacity {event.capacity ?? "limited"} · {event.ticketLabel ?? "Reservation required"}
            </p>
          </div>
          <div>
            <p className="text-base leading-8 text-white/78">{event.description}</p>
          </div>
        </div>
      </article>

      <section className="grid gap-4 md:grid-cols-2">
        {relatedEvents.map((entry) => (
          <Link
            key={entry.id}
            href={`/events/${entry.slug}`}
            className="public-panel card-hover rounded-[1.8rem] p-6"
          >
            <p className="eyebrow">{formatDateTimeLabel(entry.startsAt)}</p>
            <h2 className="mt-4 font-serif text-4xl text-white">{entry.title}</h2>
            <p className="mt-3 text-sm leading-7 text-white/62">{entry.excerpt}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
