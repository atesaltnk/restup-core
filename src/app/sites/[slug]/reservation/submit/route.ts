import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getRestaurantBySlug } from "@/lib/data";
import { getDb } from "@/lib/db/client";
import { reservations } from "@/lib/db/schema";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

const reservationSchema = z.object({
  guestName: z.string().min(2),
  guestEmail: z.string().email().optional().or(z.literal("")),
  guestPhone: z.string().min(6),
  partySize: z.coerce.number().int().min(1).max(20),
  reservationAt: z.string().min(1),
  seatingPreference: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

function redirectTo(request: NextRequest, path: string, message?: string) {
  const url = new URL(path, request.url);

  if (message) {
    url.searchParams.set("error", message);
  }

  return NextResponse.redirect(url, 303);
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { slug } = await context.params;
  const formData = await request.formData();
  const locale = request.nextUrl.searchParams.get("lang");
  const reservationPath = `/reservation${locale === "en" ? "?lang=en" : ""}`;
  const restaurant = await getRestaurantBySlug(slug);

  if (!restaurant) {
    return redirectTo(request, "/?error=restaurant-not-found");
  }

  const parsed = reservationSchema.safeParse({
    guestName: String(formData.get("guestName") ?? ""),
    guestEmail: String(formData.get("guestEmail") ?? ""),
    guestPhone: String(formData.get("guestPhone") ?? ""),
    partySize: String(formData.get("partySize") ?? ""),
    reservationAt: String(formData.get("reservationAt") ?? ""),
    seatingPreference: String(formData.get("seatingPreference") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  });

  if (!parsed.success) {
    return redirectTo(
      request,
      `${reservationPath}#reservation-form`,
      "Please complete every required reservation field.",
    );
  }

  await getDb().insert(reservations).values({
    restaurantId: restaurant.id,
    guestName: parsed.data.guestName,
    guestEmail: parsed.data.guestEmail || null,
    guestPhone: parsed.data.guestPhone,
    partySize: parsed.data.partySize,
    reservationAt: new Date(parsed.data.reservationAt),
    seatingPreference: parsed.data.seatingPreference || null,
    notes: parsed.data.notes || null,
    status: "pending",
    updatedAt: new Date(),
  });

  revalidatePath("/reservation");
  revalidatePath("/admin");
  revalidatePath("/admin/reservations");

  const url = new URL(`${reservationPath}#reservation-form`, request.url);
  url.searchParams.set("success", "1");
  return NextResponse.redirect(url, 303);
}
