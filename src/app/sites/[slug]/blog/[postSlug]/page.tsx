import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getBlogPostData } from "@/lib/data";
import { formatDateLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string; postSlug: string }>;
};

export default async function BlogPostPage({ params }: PageProps) {
  const { slug, postSlug } = await params;
  const pageData = await getBlogPostData(slug, postSlug);

  if (!pageData) {
    return null;
  }

  const { post, relatedPosts } = pageData;

  return (
    <div className="container-shell space-y-8 py-12">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-sm text-white/62 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to blog
      </Link>

      <article className="public-panel overflow-hidden rounded-[2.4rem]">
        <div className="relative h-[420px]">
          <Image src={post.coverImage} alt={post.title} fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-7">
            <p className="eyebrow">
              {formatDateLabel(post.publishedAt ?? post.createdAt)} · {post.authorName}
            </p>
            <h1 className="mt-4 font-serif text-6xl leading-none text-white">
              {post.title}
            </h1>
          </div>
        </div>
        <div className="grid gap-8 p-7 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-white/36">
              {post.readTimeMinutes} minute read
            </p>
            <p className="mt-4 text-sm leading-7 text-white/62">{post.excerpt}</p>
          </div>
          <div className="max-w-3xl">
            <p className="text-base leading-8 text-white/78">{post.content}</p>
          </div>
        </div>
      </article>

      <section className="grid gap-4 md:grid-cols-2">
        {relatedPosts.map((entry) => (
          <Link
            key={entry.id}
            href={`/blog/${entry.slug}`}
            className="public-panel card-hover rounded-[1.8rem] p-6"
          >
            <p className="eyebrow">{formatDateLabel(entry.publishedAt ?? entry.createdAt)}</p>
            <h2 className="mt-4 font-serif text-4xl text-white">{entry.title}</h2>
            <p className="mt-3 text-sm leading-7 text-white/62">{entry.excerpt}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
