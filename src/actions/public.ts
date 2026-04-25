"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { menuItems, orderItems, orders, reservations } from "@/lib/db/schema";
import { getRestaurantBySlug } from "@/lib/data";
import { isDatabaseConfigured } from "@/lib/env";
import type { CartItemPayload } from "@/lib/types";

const reservationSchema = z.object({
  guestName: z.string().min(2),
  guestEmail: z.string().email().optional().or(z.literal("")),
  guestPhone: z.string().min(6),
  partySize: z.coerce.number().int().min(1).max(20),
  reservationAt: z.string().min(1),
  seatingPreference: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
});

const orderSchema = z.object({
  customerName: z.string().min(2),
  customerPhone: z.string().min(6),
  customerEmail: z.string().email().optional().or(z.literal("")),
  serviceType: z.enum(["pickup", "delivery", "dine-in"]),
  notes: z.string().optional().or(z.literal("")),
  tableLabel: z.string().optional().or(z.literal("")),
  cart: z.string().min(2),
});

function encodeMessage(message: string) {
  return encodeURIComponent(message);
}

export async function submitReservationAction(
  slug: string,
  formData: FormData,
) {
  const restaurant = await getRestaurantBySlug(slug);

  if (!restaurant) {
    redirect("/?error=restaurant-not-found");
  }

  if (!isDatabaseConfigured()) {
    redirect(
      `/reservation?error=${encodeMessage(
        "Connect Neon to store reservations.",
      )}#reservation-form`,
    );
  }

  const parsed = reservationSchema.safeParse({
    guestName: formData.get("guestName"),
    guestEmail: formData.get("guestEmail"),
    guestPhone: formData.get("guestPhone"),
    partySize: formData.get("partySize"),
    reservationAt: formData.get("reservationAt"),
    seatingPreference: formData.get("seatingPreference"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    redirect(
      `/reservation?error=${encodeMessage(
        "Please complete every required reservation field.",
      )}#reservation-form`,
    );
  }

  const db = getDb();

  await db.insert(reservations).values({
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
  redirect("/reservation?success=1#reservation-form");
}

export async function submitOrderAction(slug: string, formData: FormData) {
  const restaurant = await getRestaurantBySlug(slug);

  if (!restaurant) {
    redirect("/?error=restaurant-not-found");
  }

  if (!isDatabaseConfigured()) {
    redirect(
      `/order-online?error=${encodeMessage(
        "Connect Neon to place online orders.",
      )}#order-form`,
    );
  }

  const parsed = orderSchema.safeParse({
    customerName: formData.get("customerName"),
    customerPhone: formData.get("customerPhone"),
    customerEmail: formData.get("customerEmail"),
    serviceType: formData.get("serviceType"),
    notes: formData.get("notes"),
    tableLabel: formData.get("tableLabel"),
    cart: formData.get("cart"),
  });

  if (!parsed.success) {
    redirect(
      `/order-online?error=${encodeMessage(
        "Please complete the guest details and cart.",
      )}#order-form`,
    );
  }

  const cartParse = z.array(
    z.object({
      menuItemId: z.string(),
      name: z.string(),
      price: z.number(),
      image: z.string().nullable(),
      quantity: z.number().int().min(1),
    }),
  );

  let rawCart: unknown;

  try {
    rawCart = JSON.parse(parsed.data.cart);
  } catch {
    redirect(
      `/order-online?error=${encodeMessage(
        "Your cart could not be read. Please refresh and try again.",
      )}#order-form`,
    );
  }

  const cartResult = cartParse.safeParse(rawCart as CartItemPayload[]);

  if (!cartResult.success || cartResult.data.length === 0) {
    redirect(
      `/order-online?error=${encodeMessage(
        "Add at least one item before submitting the order.",
      )}#order-form`,
    );
  }

  const db = getDb();
  const lineItems = cartResult.data;
  const subtotal = lineItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const serviceFee = parsed.data.serviceType === "delivery" ? 8 : 0;
  const orderNumber = `RU-${Date.now().toString().slice(-5)}`;

  const validItems = await db
    .select()
    .from(menuItems)
    .where(eq(menuItems.restaurantId, restaurant.id));

  const menuMap = new Map(validItems.map((item) => [item.id, item]));

  const sanitizedItems = lineItems.filter((item) => menuMap.has(item.menuItemId));

  if (sanitizedItems.length === 0) {
    redirect(
      `/order-online?error=${encodeMessage(
        "Your cart is out of date. Please refresh and try again.",
      )}#order-form`,
    );
  }

  const [order] = await db
    .insert(orders)
    .values({
      restaurantId: restaurant.id,
      orderNumber,
      status: "pending",
      serviceType: parsed.data.serviceType,
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      customerEmail: parsed.data.customerEmail || null,
      notes: parsed.data.notes || null,
      tableLabel:
        parsed.data.serviceType === "dine-in"
          ? parsed.data.tableLabel || null
          : null,
      subtotal,
      serviceFee,
      total: subtotal + serviceFee,
      currency: restaurant.currency,
      placedAt: new Date(),
      updatedAt: new Date(),
    })
    .returning();

  await db.insert(orderItems).values(
    sanitizedItems.map((item) => {
      const menuItem = menuMap.get(item.menuItemId)!;

      return {
        restaurantId: restaurant.id,
        orderId: order.id,
        menuItemId: menuItem.id,
        itemName: menuItem.name,
        quantity: item.quantity,
        unitPrice: menuItem.price,
        totalPrice: menuItem.price * item.quantity,
        notes: null,
      };
    }),
  );

  revalidatePath("/order-online");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  redirect(`/order-online?success=1&order=${orderNumber}#order-form`);
}
