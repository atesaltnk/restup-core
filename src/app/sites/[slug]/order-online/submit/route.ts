import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getRestaurantBySlug } from "@/lib/data";
import { getDb } from "@/lib/db/client";
import { menuItems, orderItems, orders } from "@/lib/db/schema";
import type { CartItemPayload } from "@/lib/types";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

const orderSchema = z.object({
  customerName: z.string().min(2),
  customerPhone: z.string().min(6),
  customerEmail: z.string().email().optional().or(z.literal("")),
  serviceType: z.enum(["pickup", "delivery", "dine-in"]),
  notes: z.string().optional().or(z.literal("")),
  tableLabel: z.string().optional().or(z.literal("")),
  cart: z.string().min(2),
});

const cartSchema = z.array(
  z.object({
    menuItemId: z.string(),
    name: z.string(),
    price: z.number(),
    image: z.string().nullable(),
    quantity: z.number().int().min(1),
  }),
);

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
  const orderPath = `/order-online${locale === "en" ? "?lang=en" : ""}`;
  const restaurant = await getRestaurantBySlug(slug);

  if (!restaurant) {
    return redirectTo(request, "/?error=restaurant-not-found");
  }

  const parsed = orderSchema.safeParse({
    customerName: String(formData.get("customerName") ?? ""),
    customerPhone: String(formData.get("customerPhone") ?? ""),
    customerEmail: String(formData.get("customerEmail") ?? ""),
    serviceType: String(formData.get("serviceType") ?? ""),
    notes: String(formData.get("notes") ?? ""),
    tableLabel: String(formData.get("tableLabel") ?? ""),
    cart: String(formData.get("cart") ?? ""),
  });

  if (!parsed.success) {
    return redirectTo(
      request,
      `${orderPath}#order-form`,
      "Please complete the guest details and cart.",
    );
  }

  let rawCart: unknown;

  try {
    rawCart = JSON.parse(parsed.data.cart);
  } catch {
    return redirectTo(
      request,
      `${orderPath}#order-form`,
      "Your cart could not be read. Please refresh and try again.",
    );
  }

  const cartResult = cartSchema.safeParse(rawCart as CartItemPayload[]);

  if (!cartResult.success || cartResult.data.length === 0) {
    return redirectTo(
      request,
      `${orderPath}#order-form`,
      "Add at least one item before submitting the order.",
    );
  }

  const db = getDb();
  const validItems = await db
    .select()
    .from(menuItems)
    .where(eq(menuItems.restaurantId, restaurant.id));
  const menuMap = new Map(validItems.map((item) => [item.id, item]));
  const sanitizedItems = cartResult.data.filter((item) => {
    const menuItem = menuMap.get(item.menuItemId);
    return menuItem?.isAvailable;
  });

  if (sanitizedItems.length === 0) {
    return redirectTo(
      request,
      `${orderPath}#order-form`,
      "Your cart is out of date. Please refresh and try again.",
    );
  }

  const subtotal = sanitizedItems.reduce((total, item) => {
    const menuItem = menuMap.get(item.menuItemId)!;
    return total + menuItem.price * item.quantity;
  }, 0);
  const serviceFee = parsed.data.serviceType === "delivery" ? 8 : 0;
  const orderNumber = `RU-${Date.now().toString().slice(-5)}`;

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

  const url = new URL(`${orderPath}#order-form`, request.url);
  url.searchParams.set("success", "1");
  url.searchParams.set("order", orderNumber);
  return NextResponse.redirect(url, 303);
}
