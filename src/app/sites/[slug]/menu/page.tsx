import Image from "next/image";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getMenuData } from "@/lib/data";
import {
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

export default async function MenuPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const locale = getLocaleFromSearchParams(await searchParams);
  const copy = publicCopy[locale].menu;
  const menuData = await getMenuData(slug);

  if (!menuData) {
    return null;
  }

  const { restaurant, categories } = menuData;

  return (
    <div className="pb-20">
      <section className="container-shell grid gap-10 py-16 lg:grid-cols-[0.78fr_1.22fr] lg:items-end">
        <div className="space-y-5">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="section-title text-white">
            {copy.title}
          </h1>
        </div>
        <div className="max-w-2xl space-y-5 lg:ml-auto">
          <p className="section-copy">{copy.copy}</p>
          <Link href={withLocale("/order-online", locale)} className="luxury-button">
            <ShoppingBag className="h-4 w-4" />
            {publicCopy[locale].shell.order}
          </Link>
        </div>
      </section>

      <div className="sticky top-[85px] z-20 border-y border-white/10 bg-black/72 backdrop-blur">
        <div className="container-shell thin-scrollbar flex gap-6 overflow-x-auto py-4">
          {categories.map((category) => (
            <a
              key={category.id}
              href={`#${category.slug}`}
              className="whitespace-nowrap text-sm text-white/58 transition hover:text-white"
            >
              {translateContent(category.name, locale)}
            </a>
          ))}
        </div>
      </div>

      <div className="container-shell">
        {categories.map((category, categoryIndex) => {
          const leadImage = category.items[0]?.image ?? restaurant.heroImage;

          return (
            <section
              key={category.id}
              id={category.slug}
              className="grid gap-10 border-b border-white/10 py-16 scroll-mt-36 lg:grid-cols-[0.72fr_1.28fr]"
            >
              <div className="space-y-6 lg:sticky lg:top-40 lg:self-start">
                <div>
                  <p className="eyebrow">{String(categoryIndex + 1).padStart(2, "0")}</p>
                  <h2 className="mt-3 font-serif text-5xl leading-tight text-white">
                    {translateContent(category.name, locale)}
                  </h2>
                  <p className="mt-4 max-w-md text-sm leading-7 text-white/62">
                    {translateContent(category.description, locale)}
                  </p>
                </div>
                <div className="image-reveal relative hidden h-72 overflow-hidden lg:block">
                  <Image
                    src={leadImage}
                    alt={category.name}
                    fill
                    sizes="34vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {category.items.map((item) => (
                  <article
                    key={item.id}
                    className="menu-item-card card-hover flex min-h-[30rem] flex-col overflow-hidden border border-white/12 bg-white/[0.025]"
                  >
                    <div className="image-reveal relative h-56 overflow-hidden">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="(min-width: 768px) 33vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="space-y-3">
                        <h3 className="font-serif text-3xl leading-tight text-white">
                          {translateContent(item.name, locale)}
                        </h3>
                        <p className="font-mono text-sm text-[var(--tenant-accent-strong)]">
                          {formatCurrency(
                            item.price,
                            restaurant.currency,
                            locale === "tr" ? "tr-TR" : "en-US",
                          )}
                        </p>
                      </div>
                      <p className="mt-4 text-sm leading-7 text-white/60">
                        {translateContent(item.description, locale)}
                      </p>
                      <div className="mt-auto flex flex-wrap gap-2 pt-5">
                        {translateContentList(
                          [...item.tags, ...item.dietaryNotes],
                          locale,
                        ).map((tag) => (
                          <span
                            key={tag}
                            className="border border-white/10 px-2 py-1 text-xs text-white/46"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
