import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { SiteShell } from "@/components/public/site-shell";
import { getShellData } from "@/lib/data";

export const revalidate = 60;

type PublicLayoutProps = {
  children: ReactNode;
  params: Promise<{ slug: string }>;
};

export default async function PublicLayout({
  children,
  params,
}: PublicLayoutProps) {
  const { slug } = await params;
  const locale = "tr";
  const siteData = await getShellData(slug);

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
