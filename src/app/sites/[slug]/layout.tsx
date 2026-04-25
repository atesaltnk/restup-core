import { notFound } from "next/navigation";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { SiteShell } from "@/components/public/site-shell";
import { getPublicSiteData } from "@/lib/data";
import { normalizeLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type PublicLayoutProps = {
  children: ReactNode;
  params: Promise<{ slug: string }>;
};

export default async function PublicLayout({
  children,
  params,
}: PublicLayoutProps) {
  const { slug } = await params;
  const requestHeaders = await headers();
  const locale = normalizeLocale(requestHeaders.get("x-restup-locale"));
  const siteData = await getPublicSiteData(slug);

  if (!siteData) {
    notFound();
  }

  return (
    <SiteShell
      initialLocale={locale}
      restaurant={{
        name: siteData.restaurant.name,
        tagline: siteData.restaurant.tagline,
        phone: siteData.restaurant.phone,
        address: siteData.restaurant.address,
        email: siteData.restaurant.email,
        hours: siteData.restaurant.hours,
        theme: siteData.restaurant.theme,
      }}
      announcements={siteData.announcements.map((announcement) => ({
        id: announcement.id,
        title: announcement.title,
        body: announcement.body,
        ctaLabel: announcement.ctaLabel,
        ctaHref: announcement.ctaHref,
      }))}
    >
      {children}
    </SiteShell>
  );
}
