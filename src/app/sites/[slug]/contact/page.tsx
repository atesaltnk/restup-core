import { Badge } from "@/components/ui/badge";
import { getContactData } from "@/lib/data";
import {
  getLocaleFromSearchParams,
  publicCopy,
  translateContent,
} from "@/lib/i18n";

export const revalidate = 60;

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ContactPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const locale = getLocaleFromSearchParams(await searchParams);
  const copy = publicCopy[locale].contact;
  const pageData = await getContactData(slug);

  if (!pageData) {
    return null;
  }

  const { restaurant, hours } = pageData;

  return (
    <div className="container-shell space-y-8 py-12">
      <section className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-5">
          <Badge tone="warning">{copy.badge}</Badge>
          <h1 className="section-title text-white">{copy.title}</h1>
          <p className="section-copy">{copy.copy}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <article className="public-panel p-6">
            <p className="eyebrow">{copy.call}</p>
            <p className="mt-4 font-serif text-3xl text-white">{restaurant.phone}</p>
          </article>
          <article className="public-panel p-6">
            <p className="eyebrow">{copy.email}</p>
            <p className="mt-4 font-serif text-3xl text-white">{restaurant.email}</p>
          </article>
          <article className="public-panel p-6 md:col-span-2">
            <p className="eyebrow">{copy.address}</p>
            <p className="mt-4 font-serif text-3xl text-white">{restaurant.address}</p>
          </article>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="public-panel p-6">
          <p className="eyebrow">{copy.hours}</p>
          <div className="mt-5 space-y-3 text-sm text-white/68">
            {hours.map((entry) => (
              <div key={entry.day} className="flex items-center justify-between gap-4 border-b border-white/8 pb-2 last:border-b-0">
                <span>{translateContent(entry.day, locale)}</span>
                <span>{entry.open} – {entry.close}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="public-panel p-6">
          <p className="eyebrow">{copy.map}</p>
          <div className="mt-5 flex h-[280px] items-end rounded border border-white/8 bg-white/[0.03] p-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-white/35">{copy.district}</p>
              <p className="mt-3 font-serif text-4xl text-white">{restaurant.address}</p>
              <p className="mt-4 max-w-md text-sm leading-7 text-white/60">{copy.mapCopy}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
