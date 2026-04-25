import { Badge } from "@/components/ui/badge";
import { getContactData } from "@/lib/data";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ContactPage({ params }: PageProps) {
  const { slug } = await params;
  const pageData = await getContactData(slug);

  if (!pageData) {
    return null;
  }

  const { restaurant, hours } = pageData;

  return (
    <div className="container-shell space-y-8 py-12">
      <section className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-5">
          <Badge tone="warning">Contact</Badge>
          <h1 className="section-title text-white">
            Reach the concierge, request private dining, or plan an event night.
          </h1>
          <p className="section-copy">
            Rest-Up keeps contact simple: direct lines, clear hours, and
            reservation-first hospitality.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <article className="public-panel rounded-[2rem] p-6">
            <p className="eyebrow">Call</p>
            <p className="mt-4 font-serif text-4xl text-white">{restaurant.phone}</p>
          </article>
          <article className="public-panel rounded-[2rem] p-6">
            <p className="eyebrow">Email</p>
            <p className="mt-4 font-serif text-4xl text-white">{restaurant.email}</p>
          </article>
          <article className="public-panel rounded-[2rem] p-6 md:col-span-2">
            <p className="eyebrow">Address</p>
            <p className="mt-4 font-serif text-4xl text-white">{restaurant.address}</p>
          </article>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="public-panel rounded-[2rem] p-6">
          <p className="eyebrow">Hours</p>
          <div className="mt-5 space-y-3 text-sm text-white/68">
            {hours.map((entry) => (
              <div key={entry.day} className="flex items-center justify-between gap-4">
                <span>{entry.day}</span>
                <span>
                  {entry.open} - {entry.close}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="public-panel rounded-[2rem] p-6">
          <p className="eyebrow">Map view</p>
          <div className="mt-5 flex h-[320px] items-end rounded-[1.6rem] border border-white/8 bg-[radial-gradient(circle_at_center,rgba(235,187,122,0.16),transparent_30%),linear-gradient(135deg,#101418,#0d0f13)] p-6">
            <div>
              <p className="text-xs uppercase tracking-[0.26em] text-white/36">
                Soho district
              </p>
              <p className="mt-3 font-serif text-5xl text-white">
                {restaurant.address}
              </p>
              <p className="mt-4 max-w-md text-sm leading-7 text-white/62">
                Arrive for golden-hour drinks, settle into the dining room, or
                coordinate private moments directly with the concierge.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
