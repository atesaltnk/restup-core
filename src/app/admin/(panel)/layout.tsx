import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminSession } from "@/lib/auth";
import { getAdminRestaurant } from "@/lib/data";
import { isDatabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

type PanelLayoutProps = {
  children: ReactNode;
};

export default async function AdminPanelLayout({ children }: PanelLayoutProps) {
  const session = await requireAdminSession();
  const restaurant = await getAdminRestaurant(session.restaurantId);

  if (!restaurant) {
    redirect("/admin/login");
  }

  return (
    <AdminShell
      restaurant={{ name: restaurant.name, slug: restaurant.slug }}
      adminName={session.name}
      databaseConfigured={isDatabaseConfigured()}
    >
      {children}
    </AdminShell>
  );
}
