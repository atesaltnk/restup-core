import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { getBlogListData } from "@/lib/data";
import { formatDateLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function BlogPage({ params }: PageProps) {
  const { slug } = await params;
  const pageData = await getBlogListData(slug);

  if (!pageData) {
    return null;
  }

  return (
    <div className="container-shell space-y-8 py-12">
      <section className="public-panel rounded-[2.2rem] p-6 md:p-8">
        <Badge tone="warning">Blog</Badge>
        <h1 className="mt-4 section-title text-white">
          Notes from the room, the fire program, and the after-hours menu.
        </h1>
        <p className="mt-4 max-w-3xl section-copy">
          Editorial stories that help the restaurant feel like a living brand,
          not just a menu.
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {pageData.posts.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}`}
            className="public-panel card-hover overflow-hidden rounded-[2rem]"
          >
            <div className="relative h-72">
              <Image src={post.coverImage} alt={post.title} fill className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            </div>
            <div className="space-y-4 p-6">
              <p className="eyebrow">
                {formatDateLabel(post.publishedAt ?? post.createdAt)} · {post.readTimeMinutes} min
              </p>
              <h2 className="font-serif text-4xl leading-none text-white">{post.title}</h2>
              <p className="text-sm leading-7 text-white/64">{post.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
