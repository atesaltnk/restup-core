"use server";

import { compare } from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clearSession, requireAdminSession, setSession } from "@/lib/auth";
import { getDb } from "@/lib/db/client";
import {
  announcements,
  attendance,
  blogPosts,
  dailyReports,
  events,
  inventory,
  menuCategories,
  menuItems,
  orders,
  reservations,
  staff,
  users,
} from "@/lib/db/schema";
import {
  getAdminUserByEmail,
  getRestaurantById,
} from "@/lib/data";
import { isDatabaseConfigured } from "@/lib/env";
import { defaultRestaurantSeed } from "@/lib/seed-data";
import { slugify } from "@/lib/utils";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  description: z.string().min(8),
  sortOrder: z.coerce.number().int().min(0),
  isFeatured: z.coerce.boolean().default(false),
});

const menuItemSchema = z.object({
  id: z.string().optional(),
  categoryId: z.string().min(1),
  name: z.string().min(2),
  description: z.string().min(8),
  price: z.coerce.number().positive(),
  image: z.string().url(),
  tags: z.string().optional().or(z.literal("")),
  dietaryNotes: z.string().optional().or(z.literal("")),
  prepMinutes: z.coerce.number().int().min(0).max(240),
  spiceLevel: z.coerce.number().int().min(0).max(5),
  sortOrder: z.coerce.number().int().min(0),
  isAvailable: z.coerce.boolean().default(true),
  isFeatured: z.coerce.boolean().default(false),
});

const inventorySchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  unit: z.string().min(1),
  inStock: z.coerce.number().min(0),
  parLevel: z.coerce.number().min(0),
  reorderLevel: z.coerce.number().min(0),
  supplier: z.string().optional().or(z.literal("")),
  costPerUnit: z.coerce.number().min(0).optional(),
});

const staffSchema = z.object({
  id: z.string().optional(),
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional().or(z.literal("")),
  role: z.string().min(2),
  shiftLabel: z.string().min(2),
  hourlyRate: z.coerce.number().min(0).optional(),
  isOnDuty: z.coerce.boolean().default(false),
});

const reportSchema = z.object({
  reportDate: z.string().min(1),
  revenue: z.coerce.number().min(0),
  ordersCount: z.coerce.number().int().min(0),
  coversCount: z.coerce.number().int().min(0),
  laborCost: z.coerce.number().min(0),
  wasteCost: z.coerce.number().min(0),
  notes: z.string().optional().or(z.literal("")),
});

const blogSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(4),
  excerpt: z.string().min(12),
  content: z.string().min(40),
  coverImage: z.string().url(),
  authorName: z.string().min(2),
  readTimeMinutes: z.coerce.number().int().min(1).max(60),
  isPublished: z.coerce.boolean().default(true),
});

const announcementSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(4),
  body: z.string().min(12),
  tone: z.string().min(2),
  ctaLabel: z.string().optional().or(z.literal("")),
  ctaHref: z.string().optional().or(z.literal("")),
  startsAt: z.string().optional().or(z.literal("")),
  endsAt: z.string().optional().or(z.literal("")),
  isPinned: z.coerce.boolean().default(false),
  isPublished: z.coerce.boolean().default(true),
});

const eventSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(4),
  excerpt: z.string().min(12),
  description: z.string().min(40),
  coverImage: z.string().url(),
  venue: z.string().min(2),
  startsAt: z.string().min(1),
  endsAt: z.string().optional().or(z.literal("")),
  capacity: z.coerce.number().int().min(1).optional(),
  ticketLabel: z.string().optional().or(z.literal("")),
  isPublished: z.coerce.boolean().default(true),
});

const attendanceSchema = z.object({
  staffId: z.string().min(1),
  shiftDate: z.string().min(1),
  status: z.string().min(2),
  notes: z.string().optional().or(z.literal("")),
});

function encodeMessage(message: string) {
  return encodeURIComponent(message);
}

function ensureDatabaseOrRedirect(path: string) {
  if (!isDatabaseConfigured()) {
    redirect(`${path}?error=${encodeMessage("Connect Neon to persist admin changes.")}`);
  }
}

function parseBoolean(input: FormDataEntryValue | null) {
  return input === "on" || input === "true";
}

export async function loginAdminAction(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect("/admin/login?error=invalid-credentials");
  }

  if (!isDatabaseConfigured()) {
    if (
      parsed.data.email === defaultRestaurantSeed.admin.email &&
      parsed.data.password === defaultRestaurantSeed.admin.password
    ) {
      await setSession({
        userId: "user-rest-up-client",
        restaurantId: "restaurant-rest-up-client",
        restaurantSlug: defaultRestaurantSeed.restaurant.slug,
        email: defaultRestaurantSeed.admin.email,
        name: defaultRestaurantSeed.admin.fullName,
      });

      redirect("/admin");
    }

    redirect("/admin/login?error=invalid-credentials");
  }

  let user: Awaited<ReturnType<typeof getAdminUserByEmail>>;

  try {
    user = await getAdminUserByEmail(parsed.data.email);
  } catch {
    redirect("/admin/login?error=database-unavailable");
  }

  if (!user) {
    redirect("/admin/login?error=admin-not-found");
  }

  if (!("passwordHash" in user) || typeof user.passwordHash !== "string") {
    redirect("/admin/login?error=invalid-credentials");
  }

  const validPassword = await compare(parsed.data.password, user.passwordHash);

  if (!validPassword) {
    redirect("/admin/login?error=invalid-credentials");
  }

  let restaurant: Awaited<ReturnType<typeof getRestaurantById>>;

  try {
    restaurant = await getRestaurantById(user.restaurantId);
  } catch {
    redirect("/admin/login?error=database-unavailable");
  }

  if (!restaurant) {
    redirect("/admin/login?error=restaurant-not-found");
  }

  try {
    await getDb()
      .update(users)
      .set({
        lastLoginAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id));
  } catch {
    redirect("/admin/login?error=database-unavailable");
  }

  await setSession({
    userId: user.id,
    restaurantId: user.restaurantId,
    restaurantSlug: restaurant.slug,
    email: user.email,
    name: user.fullName,
  });

  redirect("/admin");
}

export async function logoutAdminAction() {
  await clearSession();
  redirect("/admin/login");
}

export async function updateOrderStatusAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/orders");

  const orderId = String(formData.get("orderId") ?? "");
  const status = String(formData.get("status") ?? "pending");

  await getDb()
    .update(orders)
    .set({
      status,
      fulfilledAt: status === "served" ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(and(eq(orders.id, orderId), eq(orders.restaurantId, session.restaurantId)));

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
}

export async function updateReservationStatusAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/reservations");

  const reservationId = String(formData.get("reservationId") ?? "");
  const status = String(formData.get("status") ?? "pending");

  await getDb()
    .update(reservations)
    .set({
      status,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(reservations.id, reservationId),
        eq(reservations.restaurantId, session.restaurantId),
      ),
    );

  revalidatePath("/admin");
  revalidatePath("/admin/reservations");
}

export async function upsertMenuCategoryAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/menu");

  const parsed = categorySchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    description: formData.get("description"),
    sortOrder: formData.get("sortOrder"),
    isFeatured: parseBoolean(formData.get("isFeatured")),
  });

  if (!parsed.success) {
    redirect("/admin/menu?error=invalid-category");
  }

  const payload = {
    restaurantId: session.restaurantId,
    name: parsed.data.name,
    slug: slugify(parsed.data.name),
    description: parsed.data.description,
    sortOrder: parsed.data.sortOrder,
    isFeatured: parsed.data.isFeatured,
    updatedAt: new Date(),
  };

  if (parsed.data.id) {
    await getDb()
      .update(menuCategories)
      .set(payload)
      .where(
        and(
          eq(menuCategories.id, parsed.data.id),
          eq(menuCategories.restaurantId, session.restaurantId),
        ),
      );
  } else {
    await getDb().insert(menuCategories).values(payload);
  }

  revalidatePath("/menu");
  revalidatePath("/admin/menu");
}

export async function deleteMenuCategoryAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/menu");

  const id = String(formData.get("id") ?? "");

  await getDb()
    .delete(menuCategories)
    .where(
      and(
        eq(menuCategories.id, id),
        eq(menuCategories.restaurantId, session.restaurantId),
      ),
    );

  revalidatePath("/menu");
  revalidatePath("/admin/menu");
}

export async function upsertMenuItemAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/menu");

  const parsed = menuItemSchema.safeParse({
    id: formData.get("id") || undefined,
    categoryId: formData.get("categoryId"),
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    image: formData.get("image"),
    tags: formData.get("tags"),
    dietaryNotes: formData.get("dietaryNotes"),
    prepMinutes: formData.get("prepMinutes"),
    spiceLevel: formData.get("spiceLevel"),
    sortOrder: formData.get("sortOrder"),
    isAvailable: parseBoolean(formData.get("isAvailable")),
    isFeatured: parseBoolean(formData.get("isFeatured")),
  });

  if (!parsed.success) {
    redirect("/admin/menu?error=invalid-menu-item");
  }

  const payload = {
    restaurantId: session.restaurantId,
    categoryId: parsed.data.categoryId,
    name: parsed.data.name,
    slug: slugify(parsed.data.name),
    description: parsed.data.description,
    price: parsed.data.price,
    image: parsed.data.image,
    tags: parsed.data.tags
      ? parsed.data.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
      : [],
    dietaryNotes: parsed.data.dietaryNotes
      ? parsed.data.dietaryNotes
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      : [],
    prepMinutes: parsed.data.prepMinutes,
    spiceLevel: parsed.data.spiceLevel,
    isAvailable: parsed.data.isAvailable,
    isFeatured: parsed.data.isFeatured,
    sortOrder: parsed.data.sortOrder,
    updatedAt: new Date(),
  };

  if (parsed.data.id) {
    await getDb()
      .update(menuItems)
      .set(payload)
      .where(
        and(
          eq(menuItems.id, parsed.data.id),
          eq(menuItems.restaurantId, session.restaurantId),
        ),
      );
  } else {
    await getDb().insert(menuItems).values(payload);
  }

  revalidatePath("/menu");
  revalidatePath("/order-online");
  revalidatePath("/admin/menu");
}

export async function deleteMenuItemAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/menu");

  const id = String(formData.get("id") ?? "");

  await getDb()
    .delete(menuItems)
    .where(and(eq(menuItems.id, id), eq(menuItems.restaurantId, session.restaurantId)));

  revalidatePath("/menu");
  revalidatePath("/order-online");
  revalidatePath("/admin/menu");
}

export async function upsertInventoryItemAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/inventory");

  const parsed = inventorySchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    unit: formData.get("unit"),
    inStock: formData.get("inStock"),
    parLevel: formData.get("parLevel"),
    reorderLevel: formData.get("reorderLevel"),
    supplier: formData.get("supplier"),
    costPerUnit: formData.get("costPerUnit") || undefined,
  });

  if (!parsed.success) {
    redirect("/admin/inventory?error=invalid-stock-item");
  }

  const payload = {
    restaurantId: session.restaurantId,
    name: parsed.data.name,
    unit: parsed.data.unit,
    inStock: parsed.data.inStock,
    parLevel: parsed.data.parLevel,
    reorderLevel: parsed.data.reorderLevel,
    supplier: parsed.data.supplier || null,
    costPerUnit: parsed.data.costPerUnit ?? null,
    lastRestockedAt: new Date(),
    updatedAt: new Date(),
  };

  if (parsed.data.id) {
    await getDb()
      .update(inventory)
      .set(payload)
      .where(
        and(
          eq(inventory.id, parsed.data.id),
          eq(inventory.restaurantId, session.restaurantId),
        ),
      );
  } else {
    await getDb().insert(inventory).values(payload);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/inventory");
}

export async function deleteInventoryItemAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/inventory");

  const id = String(formData.get("id") ?? "");

  await getDb()
    .delete(inventory)
    .where(and(eq(inventory.id, id), eq(inventory.restaurantId, session.restaurantId)));

  revalidatePath("/admin");
  revalidatePath("/admin/inventory");
}

export async function upsertStaffAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/staff");

  const parsed = staffSchema.safeParse({
    id: formData.get("id") || undefined,
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    role: formData.get("role"),
    shiftLabel: formData.get("shiftLabel"),
    hourlyRate: formData.get("hourlyRate") || undefined,
    isOnDuty: parseBoolean(formData.get("isOnDuty")),
  });

  if (!parsed.success) {
    redirect("/admin/staff?error=invalid-staff-member");
  }

  const payload = {
    restaurantId: session.restaurantId,
    fullName: parsed.data.fullName,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    role: parsed.data.role,
    shiftLabel: parsed.data.shiftLabel,
    hourlyRate: parsed.data.hourlyRate ?? null,
    isOnDuty: parsed.data.isOnDuty,
    updatedAt: new Date(),
  };

  if (parsed.data.id) {
    await getDb()
      .update(staff)
      .set(payload)
      .where(and(eq(staff.id, parsed.data.id), eq(staff.restaurantId, session.restaurantId)));
  } else {
    await getDb().insert(staff).values(payload);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/staff");
}

export async function deleteStaffAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/staff");

  const id = String(formData.get("id") ?? "");

  await getDb()
    .delete(staff)
    .where(and(eq(staff.id, id), eq(staff.restaurantId, session.restaurantId)));

  revalidatePath("/admin");
  revalidatePath("/admin/staff");
}

export async function markAttendanceAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/staff");

  const parsed = attendanceSchema.safeParse({
    staffId: formData.get("staffId"),
    shiftDate: formData.get("shiftDate"),
    status: formData.get("status"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    redirect("/admin/staff?error=invalid-attendance-entry");
  }

  await getDb().insert(attendance).values({
    restaurantId: session.restaurantId,
    staffId: parsed.data.staffId,
    shiftDate: parsed.data.shiftDate,
    status: parsed.data.status,
    clockIn:
      parsed.data.status === "clocked-in" ? new Date() : null,
    clockOut:
      parsed.data.status === "clocked-out" ? new Date() : null,
    notes: parsed.data.notes || null,
  });

  revalidatePath("/admin/staff");
}

export async function upsertDailyReportAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/reports");

  const parsed = reportSchema.safeParse({
    reportDate: formData.get("reportDate"),
    revenue: formData.get("revenue"),
    ordersCount: formData.get("ordersCount"),
    coversCount: formData.get("coversCount"),
    laborCost: formData.get("laborCost"),
    wasteCost: formData.get("wasteCost"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    redirect("/admin/reports?error=invalid-report-entry");
  }

  await getDb()
    .insert(dailyReports)
    .values({
      restaurantId: session.restaurantId,
      reportDate: parsed.data.reportDate,
      revenue: parsed.data.revenue,
      ordersCount: parsed.data.ordersCount,
      coversCount: parsed.data.coversCount,
      laborCost: parsed.data.laborCost,
      wasteCost: parsed.data.wasteCost,
      notes: parsed.data.notes || null,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [dailyReports.restaurantId, dailyReports.reportDate],
      set: {
        revenue: parsed.data.revenue,
        ordersCount: parsed.data.ordersCount,
        coversCount: parsed.data.coversCount,
        laborCost: parsed.data.laborCost,
        wasteCost: parsed.data.wasteCost,
        notes: parsed.data.notes || null,
        updatedAt: new Date(),
      },
    });

  revalidatePath("/admin");
  revalidatePath("/admin/reports");
}

export async function upsertBlogPostAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/content");

  const parsed = blogSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    excerpt: formData.get("excerpt"),
    content: formData.get("content"),
    coverImage: formData.get("coverImage"),
    authorName: formData.get("authorName"),
    readTimeMinutes: formData.get("readTimeMinutes"),
    isPublished: parseBoolean(formData.get("isPublished")),
  });

  if (!parsed.success) {
    redirect("/admin/content?error=invalid-blog-post");
  }

  const baseValues = {
    title: parsed.data.title,
    slug: slugify(parsed.data.title),
    excerpt: parsed.data.excerpt,
    content: parsed.data.content,
    coverImage: parsed.data.coverImage,
    authorName: parsed.data.authorName,
    readTimeMinutes: parsed.data.readTimeMinutes,
    isPublished: parsed.data.isPublished,
    updatedAt: new Date(),
  };

  if (parsed.data.id) {
    await getDb()
      .update(blogPosts)
      .set(baseValues)
      .where(
        and(
          eq(blogPosts.id, parsed.data.id),
          eq(blogPosts.restaurantId, session.restaurantId),
        ),
      );
  } else {
    await getDb().insert(blogPosts).values({
      ...baseValues,
      restaurantId: session.restaurantId,
      publishedAt: parsed.data.isPublished ? new Date() : null,
    });
  }

  revalidatePath("/blog");
  revalidatePath("/admin/content");
}

export const createBlogPostAction = upsertBlogPostAction;

export async function deleteBlogPostAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/content");

  const id = String(formData.get("id") ?? "");

  await getDb()
    .delete(blogPosts)
    .where(and(eq(blogPosts.id, id), eq(blogPosts.restaurantId, session.restaurantId)));

  revalidatePath("/blog");
  revalidatePath("/admin/content");
}

export async function upsertAnnouncementAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/content");

  const parsed = announcementSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    body: formData.get("body"),
    tone: formData.get("tone"),
    ctaLabel: formData.get("ctaLabel"),
    ctaHref: formData.get("ctaHref"),
    startsAt: formData.get("startsAt"),
    endsAt: formData.get("endsAt"),
    isPinned: parseBoolean(formData.get("isPinned")),
    isPublished: parseBoolean(formData.get("isPublished")),
  });

  if (!parsed.success) {
    redirect("/admin/content?error=invalid-announcement");
  }

  const values = {
    title: parsed.data.title,
    body: parsed.data.body,
    tone: parsed.data.tone,
    ctaLabel: parsed.data.ctaLabel || null,
    ctaHref: parsed.data.ctaHref || null,
    startsAt: parsed.data.startsAt ? new Date(parsed.data.startsAt) : null,
    endsAt: parsed.data.endsAt ? new Date(parsed.data.endsAt) : null,
    isPinned: parsed.data.isPinned,
    isPublished: parsed.data.isPublished,
    updatedAt: new Date(),
  };

  if (parsed.data.id) {
    await getDb()
      .update(announcements)
      .set(values)
      .where(
        and(
          eq(announcements.id, parsed.data.id),
          eq(announcements.restaurantId, session.restaurantId),
        ),
      );
  } else {
    await getDb().insert(announcements).values({
      ...values,
      restaurantId: session.restaurantId,
    });
  }

  revalidatePath("/");
  revalidatePath("/announcements");
  revalidatePath("/admin/content");
}

export const createAnnouncementAction = upsertAnnouncementAction;

export async function deleteAnnouncementAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/content");

  const id = String(formData.get("id") ?? "");

  await getDb()
    .delete(announcements)
    .where(
      and(
        eq(announcements.id, id),
        eq(announcements.restaurantId, session.restaurantId),
      ),
    );

  revalidatePath("/");
  revalidatePath("/announcements");
  revalidatePath("/admin/content");
}

export async function upsertEventAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/content");

  const parsed = eventSchema.safeParse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    excerpt: formData.get("excerpt"),
    description: formData.get("description"),
    coverImage: formData.get("coverImage"),
    venue: formData.get("venue"),
    startsAt: formData.get("startsAt"),
    endsAt: formData.get("endsAt"),
    capacity: formData.get("capacity") || undefined,
    ticketLabel: formData.get("ticketLabel"),
    isPublished: parseBoolean(formData.get("isPublished")),
  });

  if (!parsed.success) {
    redirect("/admin/content?error=invalid-event");
  }

  const values = {
    title: parsed.data.title,
    slug: slugify(parsed.data.title),
    excerpt: parsed.data.excerpt,
    description: parsed.data.description,
    coverImage: parsed.data.coverImage,
    venue: parsed.data.venue,
    startsAt: new Date(parsed.data.startsAt),
    endsAt: parsed.data.endsAt ? new Date(parsed.data.endsAt) : null,
    capacity: parsed.data.capacity ?? null,
    ticketLabel: parsed.data.ticketLabel || null,
    isPublished: parsed.data.isPublished,
    updatedAt: new Date(),
  };

  if (parsed.data.id) {
    await getDb()
      .update(events)
      .set(values)
      .where(
        and(
          eq(events.id, parsed.data.id),
          eq(events.restaurantId, session.restaurantId),
        ),
      );
  } else {
    await getDb().insert(events).values({
      ...values,
      restaurantId: session.restaurantId,
    });
  }

  revalidatePath("/events");
  revalidatePath("/admin/content");
}

export const createEventAction = upsertEventAction;

export async function deleteEventAction(formData: FormData) {
  const session = await requireAdminSession();
  ensureDatabaseOrRedirect("/admin/content");

  const id = String(formData.get("id") ?? "");

  await getDb()
    .delete(events)
    .where(and(eq(events.id, id), eq(events.restaurantId, session.restaurantId)));

  revalidatePath("/events");
  revalidatePath("/admin/content");
}
