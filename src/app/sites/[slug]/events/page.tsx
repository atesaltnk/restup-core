import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { getEventsData } from "@/lib/data";
import { formatDateTimeLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function EventsPage({ params }: PageProps) {
  const { slug } = await params;
  const pageData = await getEventsData(slug);

  if (!pageData) {
    return null;
  }

  return (
    <div className="container-shell space-y-8 py-12">
      <section className="public-panel rounded-[2.2rem] p-6 md:p-8">
        <Badge tone="warning">Events</Badge>
        <h1 className="mt-4 section-title text-white">
          Special dinners, chef&apos;s counter nights, and listening-room service.
        </h1>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {pageData.events.map((event) => (
          <Link
            key={event.id}
            href={`/events/${event.slug}`}
            className="public-panel card-hover overflow-hidden rounded-[2rem]"
          >
            <div className="relative h-72">
              <Image src={event.coverImage} alt={event.title} fill className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            </div>
            <div className="space-y-4 p-6">
              <p className="eyebrow">{formatDateTimeLabel(event.startsAt)}</p>
              <h2 className="font-serif text-4xl leading-none text-white">{event.title}</h2>
              <p className="text-sm leading-7 text-white/64">{event.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
