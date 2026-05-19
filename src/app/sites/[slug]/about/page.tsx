import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { getPublicSiteData } from "@/lib/data";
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

export default async function AboutPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const locale = getLocaleFromSearchParams(await searchParams);
  const copy = publicCopy[locale].about;
  const siteData = await getPublicSiteData(slug);

  if (!siteData) {
    return null;
  }

  const { restaurant } = siteData;

  return (
    <div className="container-shell space-y-10 py-12">
      <section className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <div className="space-y-5">
          <Badge tone="warning">{copy.badge}</Badge>
          <h1 className="section-title text-white">{copy.title}</h1>
          <p className="section-copy">
            {translateContent(restaurant.description, locale)} {copy.suffix}
          </p>
        </div>

        <div className="public-panel overflow-hidden">
          <div className="relative h-[480px]">
            <Image src={restaurant.gallery[0]} alt={restaurant.name} fill className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-3">
        {copy.cards.map((card, index) => (
          <article key={index} className="public-panel p-6">
            <p className="eyebrow">{copy.principle}</p>
            <h2 className="mt-4 font-serif text-3xl text-white">{card.title}</h2>
            <p className="mt-3 text-sm leading-7 text-white/65">{card.copy}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        {restaurant.gallery.slice(1).map((image, index) => (
          <div key={image} className="public-panel overflow-hidden">
            <div className="relative h-[380px]">
              <Image
                src={image}
                alt={`${restaurant.name} ${index + 1}`}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
