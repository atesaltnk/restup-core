import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getBlogPostData } from "@/lib/data";
import {
  getLocaleFromSearchParams,
  publicCopy,
  translateContent,
  withLocale,
} from "@/lib/i18n";
import { formatDateLabel } from "@/lib/utils";

export const revalidate = 60;

type PageProps = {
  params: Promise<{ slug: string; postSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function BlogPostPage({ params, searchParams }: PageProps) {
  const { slug, postSlug } = await params;
  const locale = getLocaleFromSearchParams(await searchParams);
  const copy = publicCopy[locale].blog;
  const pageData = await getBlogPostData(slug, postSlug);

  if (!pageData) {
    return null;
  }

  const { post, relatedPosts } = pageData;

  return (
    <div className="container-shell space-y-8 py-12">
      <Link
        href={withLocale("/blog", locale)}
        className="inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        {copy.back}
      </Link>

      <article className="public-panel overflow-hidden">
        <div className="relative h-[400px]">
          <Image src={post.coverImage} alt={translateContent(post.title, locale)} fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-7">
            <p className="eyebrow">
              {formatDateLabel(post.publishedAt ?? post.createdAt)} · {post.authorName}
            </p>
            <h1 className="mt-3 font-serif text-5xl leading-tight text-white">
              {translateContent(post.title, locale)}
            </h1>
          </div>
        </div>
        <div className="grid gap-8 p-7 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm uppercase tracking-widest text-white/36">
              {post.readTimeMinutes} {copy.minuteRead}
            </p>
            <p className="mt-4 text-sm leading-7 text-white/62">
              {translateContent(post.excerpt, locale)}
            </p>
          </div>
          <div className="max-w-3xl">
            <p className="text-base leading-8 text-white/78">
              {translateContent(post.content, locale)}
            </p>
          </div>
        </div>
      </article>

      {relatedPosts.length > 0 ? (
        <section className="grid gap-4 md:grid-cols-2">
          {relatedPosts.map((entry) => (
            <Link
              key={entry.id}
              href={withLocale(`/blog/${entry.slug}`, locale)}
              className="public-panel card-hover p-6"
            >
              <p className="eyebrow">{formatDateLabel(entry.publishedAt ?? entry.createdAt)}</p>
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
