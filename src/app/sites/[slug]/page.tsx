import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { getPublicSiteData } from "@/lib/data";
import {
  formatDateLocalized,
  formatDateTimeLocalized,
  getLocaleFromSearchParams,
  publicCopy,
  translateContent,
  translateContentList,
  withLocale,
} from "@/lib/i18n";
import { formatCurrency } from "@/lib/utils";

export const revalidate = 60;

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HomePage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const locale = getLocaleFromSearchParams(await searchParams);
  const copy = publicCopy[locale].home;
  const siteData = await getPublicSiteData(slug);

  if (!siteData) {
    return null;
  }

  const { restaurant, featuredItems, latestPosts, events, categories } = siteData;
  const featuredCategories = categories.filter((c) => c.isFeatured);
  const leadItem = featuredItems[0];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={restaurant.heroImage}
            alt={restaurant.name}
            fill
            priority
            sizes="100vw"
            className="luxury-image object-cover"
          />
          <div className="luxury-overlay absolute inset-0" />
        </div>

        <div className="container-shell luxury-hero relative flex flex-col items-center justify-center py-16 text-center">
          <p className="eyebrow fade-up">{copy.eyebrow}</p>
          <h1 className="fade-up-delay mt-4 font-serif text-5xl leading-tight text-white drop-shadow md:text-7xl">
            {restaurant.name}
          </h1>
          <p className="fade-up-delay-2 mx-auto mt-5 max-w-xl text-sm leading-7 text-white/72 md:text-base">
            {translateContent(restaurant.description, locale)}
          </p>
          <div className="fade-up-delay-3 mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link href={withLocale("/reservation", locale)} className="luxury-button luxury-button-primary">
              {copy.primaryCta}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href={withLocale("/menu", locale)} className="luxury-button">
              {copy.secondaryCta}
            </Link>
            {/* order-online butonu şimdilik gizli */}
            {false && (
              <Link href={withLocale("/order-online", locale)} className="luxury-button luxury-button-muted">
                <ShoppingBag className="h-4 w-4" />
                {publicCopy[locale].shell.order}
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="border-b border-white/8">
        <div className="container-shell grid grid-cols-3 divide-x divide-white/8">
          {copy.stats.map(([label, value, statCopy]) => (
            <div key={label} className="px-6 py-5 text-center">
              <p className="eyebrow">{label}</p>
              <p className="mt-2 font-serif text-2xl text-white">{value}</p>
              <p className="mt-1 text-xs text-white/48">{statCopy}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Deneyim + Kategoriler */}
      <section className="container-shell grid gap-10 py-16 lg:grid-cols-2 lg:items-start">
        <div className="space-y-4 lg:sticky lg:top-28">
          <p className="eyebrow">{copy.experience}</p>
          <h2 className="section-title text-white">{copy.experienceTitle}</h2>
          <p className="section-copy">{copy.experienceCopy}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {featuredCategories.slice(0, 4).map((category, index) => (
            <article key={category.id} className="public-panel card-hover overflow-hidden">
              <div className="relative h-44">
                <Image
                  src={restaurant.gallery[index % restaurant.gallery.length]}
                  alt={translateContent(category.name, locale)}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              </div>
              <div className="p-4">
                <h3 className="font-serif text-xl text-white">
                  {translateContent(category.name, locale)}
                </h3>
                <p className="mt-1.5 text-xs leading-6 text-white/58">
                  {translateContent(category.description, locale)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Öne çıkan ürün */}
      {leadItem ? (
        <section className="border-t border-white/8">
          <div className="container-shell grid gap-10 py-16 lg:grid-cols-2 lg:items-center">
            <div className="relative min-h-[380px] overflow-hidden rounded-lg">
              <Image
                src={leadItem.image}
                alt={translateContent(leadItem.name, locale)}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>
            <div className="space-y-5">
              <p className="eyebrow">{copy.signatureMenu}</p>
              <h2 className="section-title text-white">
                {translateContent(leadItem.name, locale)}
              </h2>
              <p className="section-copy">
                {translateContent(leadItem.description, locale)}
              </p>
              <p className="font-mono text-sm text-[var(--tenant-accent-strong)]">
                {formatCurrency(leadItem.price, restaurant.currency, locale === "tr" ? "tr-TR" : "en-US")}
              </p>
              <div className="luxury-rule" />
              <div className="space-y-3">
                {featuredItems.slice(1, 4).map((item) => (
                  <Link
                    key={item.id}
                    href={withLocale("/menu", locale)}
                    className="flex items-center justify-between gap-4 border-b border-white/8 pb-3 text-sm"
                  >
                    <span>
                      <span className="block font-medium text-white/90">
                        {translateContent(item.name, locale)}
                      </span>
                      <span className="mt-0.5 block text-xs text-white/44">
                        {translateContentList(item.tags, locale).join(" · ")}
                      </span>
                    </span>
                    <span className="font-mono text-xs text-white/55 shrink-0">
                      {formatCurrency(item.price, restaurant.currency, locale === "tr" ? "tr-TR" : "en-US")}
                    </span>
                  </Link>
                ))}
              </div>
              <Link href={withLocale("/menu", locale)} className="luxury-button">
                {copy.fullMenu}
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* Galeri */}
      <section className="border-t border-white/8">
        <div className="container-shell grid grid-cols-3 gap-3 py-16">
          {restaurant.gallery.map((image, index) => (
            <div key={image} className="relative aspect-square overflow-hidden rounded-lg">
              <Image
                src={image}
                alt={`${restaurant.name} ${index + 1}`}
                fill
                sizes="(min-width: 768px) 33vw, 50vw"
                className="luxury-image object-cover"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Etkinlikler + Blog */}
      <section className="border-t border-white/8">
        <div className="container-shell grid gap-10 py-16 lg:grid-cols-2">
          {/* Etkinlikler */}
          <div className="space-y-5">
            <p className="eyebrow">{copy.events}</p>
            <h2 className="section-title text-white">{copy.eventsTitle}</h2>
            <div className="space-y-3">
              {events.slice(0, 2).map((event) => (
                <Link
                  key={event.id}
                  href={withLocale(`/events/${event.slug}`, locale)}
                  className="public-panel card-hover block p-5"
                >
                  <div className="flex items-center gap-2 text-xs text-white/44">
                    <Clock3 className="h-3.5 w-3.5" />
                    {formatDateTimeLocalized(event.startsAt, locale)}
                  </div>
                  <h3 className="mt-3 font-serif text-2xl text-white leading-snug">
                    {translateContent(event.title, locale)}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-white/58">
                    {translateContent(event.excerpt, locale)}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* Blog */}
          <div className="space-y-5">
            <p className="eyebrow">{copy.journal}</p>
            <h2 className="section-title text-white">{copy.journalTitle}</h2>
            <div className="space-y-3">
              {latestPosts.slice(0, 2).map((post) => (
                <Link
                  key={post.id}
                  href={withLocale(`/blog/${post.slug}`, locale)}
                  className="public-panel card-hover block p-5"
                >
                  <p className="eyebrow">{formatDateLocalized(post.publishedAt ?? post.createdAt, locale)}</p>
                  <h3 className="mt-3 font-serif text-2xl text-white leading-snug">
                    {translateContent(post.title, locale)}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-white/58">
                    {translateContent(post.excerpt, locale)}
                  </p>
                </Link>
              ))}
            </div>
            <Link href={withLocale("/blog", locale)} className="gold-link text-sm font-semibold">
              {copy.readJournal} →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
