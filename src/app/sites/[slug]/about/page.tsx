import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { getPublicSiteData } from "@/lib/data";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function AboutPage({ params }: PageProps) {
  const { slug } = await params;
  const siteData = await getPublicSiteData(slug);

  if (!siteData) {
    return null;
  }

  const { restaurant } = siteData;

  return (
    <div className="container-shell space-y-12 py-12">
      <section className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <div className="space-y-5">
          <Badge tone="warning">About the room</Badge>
          <h1 className="section-title text-white">
            Modern hospitality shaped like an editorial experience.
          </h1>
          <p className="section-copy">
            {restaurant.description} The room is designed to feel warm, grounded,
            and cinematic, with a service rhythm that keeps guests present rather
            than rushed.
          </p>
        </div>

        <div className="public-panel overflow-hidden rounded-[2.4rem]">
          <div className="relative h-[520px]">
            <Image src={restaurant.gallery[0]} alt={restaurant.name} fill className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        {[
          {
            title: "Story-led dining",
            copy: "Course progression, lighting, and pacing are composed as one continuous evening arc.",
          },
          {
            title: "Live-fire precision",
            copy: "The kitchen works with coal and controlled rest to deliver depth without heaviness.",
          },
          {
            title: "Calm service",
            copy: "Front-of-house gestures are subtle, warm, and timed to preserve the atmosphere of the room.",
          },
        ].map((value) => (
          <article
            key={value.title}
            className="public-panel rounded-[2rem] p-6"
          >
            <p className="eyebrow">Principle</p>
            <h2 className="mt-4 font-serif text-4xl text-white">{value.title}</h2>
            <p className="mt-4 text-sm leading-7 text-white/65">{value.copy}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        {restaurant.gallery.slice(1).map((image, index) => (
          <div key={image} className="public-panel overflow-hidden rounded-[2rem]">
            <div className="relative h-[420px]">
              <Image
                src={image}
                alt={`${restaurant.name} scene ${index + 1}`}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
