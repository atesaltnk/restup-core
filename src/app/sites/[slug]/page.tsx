import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock3, ShoppingBag } from "lucide-react";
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

export const dynamic = "force-dynamic";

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
  const featuredCategories = categories.filter((category) => category.isFeatured);
  const leadItem = featuredItems[0];

  return (
    <div className="pb-20">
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

        <div className="container-shell luxury-hero relative flex items-center py-16 md:py-20">
          <div className="max-w-4xl space-y-7">
            <p className="eyebrow fade-up">{copy.eyebrow}</p>
            <h1 className="fade-up-delay font-serif text-6xl leading-tight text-white drop-shadow-2xl md:text-8xl">
              {restaurant.name}
            </h1>
            <p className="fade-up-delay-2 max-w-2xl text-base leading-8 text-white/74 md:text-lg">
              {translateContent(restaurant.description, locale)}{" "}
              {copy.descriptionSuffix}
            </p>
            <div className="fade-up-delay-3 flex flex-wrap gap-3">
              <Link href={withLocale("/reservation", locale)} className="luxury-button">
                {copy.primaryCta}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={withLocale("/menu", locale)}
                className="luxury-button luxury-button-muted"
              >
                {copy.secondaryCta}
              </Link>
              <Link
                href={withLocale("/order-online", locale)}
                className="luxury-button luxury-button-muted"
              >
                <ShoppingBag className="h-4 w-4" />
                {publicCopy[locale].shell.order}
              </Link>
            </div>
          </div>
        </div>

        <div className="container-shell appear relative -mt-12 grid gap-0 border border-white/12 bg-black/70 backdrop-blur md:grid-cols-3">
          {copy.stats.map(([label, value, statCopy]) => (
            <div key={label} className="border-b border-white/10 p-5 md:border-b-0 md:border-r last:md:border-r-0">
              <p className="eyebrow">{label}</p>
              <p className="mt-3 font-serif text-3xl text-white">{value}</p>
              <p className="mt-1 text-sm text-white/54">{statCopy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-shell grid gap-12 py-24 lg:grid-cols-[0.78fr_1.22fr] lg:items-start">
        <div className="space-y-5 lg:sticky lg:top-32">
          <p className="eyebrow">{copy.experience}</p>
          <h2 className="font-serif text-5xl leading-tight text-white md:text-6xl">
            {copy.experienceTitle}
          </h2>
          <p className="section-copy">
            {copy.experienceCopy}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {featuredCategories.slice(0, 3).map((category, index) => (
            <article key={category.id} className="image-reveal card-hover overflow-hidden border border-white/12 bg-white/[0.025]">
              <div className="relative h-64">
                <Image
                  src={restaurant.gallery[index % restaurant.gallery.length]}
                  alt={category.name}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/16 to-transparent" />
              </div>
              <div className="space-y-3 p-5">
                <h3 className="font-serif text-3xl text-white">
                  {translateContent(category.name, locale)}
                </h3>
                <p className="text-sm leading-7 text-white/62">
                  {translateContent(category.description, locale)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {leadItem ? (
        <section className="border-y border-white/10 bg-white/[0.025]">
          <div className="container-shell grid gap-10 py-20 lg:grid-cols-[1.04fr_0.96fr] lg:items-center">
            <div className="image-reveal relative min-h-[460px] overflow-hidden">
              <Image
                src={leadItem.image}
                alt={leadItem.name}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/68 to-transparent" />
            </div>
            <div className="space-y-6">
              <p className="eyebrow">{copy.signatureMenu}</p>
              <h2 className="font-serif text-5xl leading-tight text-white md:text-6xl">
                {translateContent(leadItem.name, locale)}
              </h2>
              <p className="section-copy">
                {translateContent(leadItem.description, locale)}
              </p>
              <p className="font-mono text-sm text-[var(--tenant-accent-strong)]">
                {formatCurrency(
                  leadItem.price,
                  restaurant.currency,
                  locale === "tr" ? "tr-TR" : "en-US",
                )}
              </p>
              <div className="luxury-rule" />
              <div className="space-y-4">
                {featuredItems.slice(1, 4).map((item) => (
                  <Link
                    key={item.id}
                    href={withLocale("/menu", locale)}
                    className="group flex items-center justify-between gap-6 border-b border-white/10 pb-4"
                  >
                    <span>
                      <span className="block font-serif text-2xl text-white group-hover:text-[var(--tenant-accent-strong)]">
                        {translateContent(item.name, locale)}
                      </span>
                      <span className="mt-1 block text-sm text-white/50">
                        {translateContentList(item.tags, locale).join(" / ")}
                      </span>
                    </span>
                    <span className="font-mono text-sm text-white/60">
                      {formatCurrency(
                        item.price,
                        restaurant.currency,
                        locale === "tr" ? "tr-TR" : "en-US",
                      )}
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

      <section className="container-shell grid gap-6 py-24 md:grid-cols-3">
        {restaurant.gallery.map((image, index) => (
          <div
            key={image}
            className="image-reveal relative min-h-[360px] overflow-hidden border border-white/10"
          >
            <Image
              src={image}
              alt={`${restaurant.name} gallery ${index + 1}`}
              fill
              sizes="(min-width: 768px) 33vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/64 via-black/8 to-transparent" />
          </div>
        ))}
      </section>

      <section className="border-y border-white/10 bg-black/22">
        <div className="container-shell grid gap-12 py-20 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-5">
            <p className="eyebrow">{copy.events}</p>
            <h2 className="font-serif text-5xl leading-tight text-white md:text-6xl">
              {copy.eventsTitle}
            </h2>
            <p className="section-copy">
              {copy.eventsCopy}
            </p>
          </div>
          <div className="space-y-4">
            {events.slice(0, 2).map((event) => (
              <Link
                key={event.id}
                href={withLocale(`/events/${event.slug}`, locale)}
                className="card-hover block border border-white/12 bg-white/[0.025] p-6"
              >
                <div className="flex items-center gap-2 text-xs text-white/44">
                  <Clock3 className="h-4 w-4" />
                  {formatDateTimeLocalized(event.startsAt, locale)}
                </div>
                <h3 className="mt-4 font-serif text-4xl leading-tight text-white">
                  {translateContent(event.title, locale)}
                </h3>
                <p className="mt-3 text-sm leading-7 text-white/62">
                  {translateContent(event.excerpt, locale)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-shell grid gap-10 py-24 lg:grid-cols-[0.92fr_1.08fr]">
        <div className="space-y-5">
          <p className="eyebrow">{copy.journal}</p>
          <h2 className="font-serif text-5xl leading-tight text-white md:text-6xl">
            {copy.journalTitle}
          </h2>
          <Link
            href={withLocale("/blog", locale)}
            className="gold-link text-sm font-semibold"
          >
            {copy.readJournal}
          </Link>
        </div>
        <div className="grid gap-4">
          {latestPosts.slice(0, 2).map((post) => (
            <Link
              key={post.id}
              href={withLocale(`/blog/${post.slug}`, locale)}
              className="card-hover border border-white/12 bg-white/[0.025] p-6"
            >
              <p className="eyebrow">
                {formatDateLocalized(post.publishedAt ?? post.createdAt, locale)}
              </p>
              <h3 className="mt-4 font-serif text-4xl leading-tight text-white">
                {translateContent(post.title, locale)}
              </h3>
              <p className="mt-4 text-sm leading-7 text-white/62">
                {translateContent(post.excerpt, locale)}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
