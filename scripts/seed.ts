import { existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import { hash } from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { config as loadEnv } from "dotenv";
import * as schema from "../src/lib/db/schema";
import {
  announcements,
  attendance,
  blogPosts,
  dailyReports,
  events,
  inventory,
  menuCategories,
  menuItems,
  orderItems,
  orders,
  reservations,
  restaurants,
  staff,
  users,
} from "../src/lib/db/schema";
import { defaultRestaurantSeed } from "../src/lib/seed-data";

for (const path of [".env.local", ".env", ".env.example"]) {
  if (existsSync(path)) {
    loadEnv({ path, override: false });
  }
}

let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null;

function getDb() {
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is missing. Add it to .env.local first.");
  }

  dbInstance ??= drizzle(neon(databaseUrl), { schema });
  return dbInstance;
}

async function upsertRestaurant() {
  const db = getDb();
  const seed = defaultRestaurantSeed;
  const [restaurant] = await db
    .insert(restaurants)
    .values({
      ...seed.restaurant,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: restaurants.slug,
      set: {
        ...seed.restaurant,
        updatedAt: new Date(),
      },
    })
    .returning();

  return restaurant;
}

async function upsertAdmin(restaurantId: string) {
  const db = getDb();
  const seed = defaultRestaurantSeed;
  const passwordHash = await hash(seed.admin.password, 12);
  const [userByEmail] = await db
    .select()
    .from(users)
    .where(eq(users.email, seed.admin.email))
    .limit(1);

  if (userByEmail) {
    await db
      .update(users)
      .set({
        restaurantId,
        fullName: seed.admin.fullName,
        passwordHash,
        role: "admin",
        updatedAt: new Date(),
      })
      .where(eq(users.id, userByEmail.id));
    return;
  }

  const [userByRestaurant] = await db
    .select()
    .from(users)
    .where(eq(users.restaurantId, restaurantId))
    .limit(1);

  if (userByRestaurant) {
    await db
      .update(users)
      .set({
        fullName: seed.admin.fullName,
        email: seed.admin.email,
        passwordHash,
        role: "admin",
        updatedAt: new Date(),
      })
      .where(eq(users.id, userByRestaurant.id));
    return;
  }

  await db.insert(users).values({
    restaurantId,
    fullName: seed.admin.fullName,
    email: seed.admin.email,
    passwordHash,
    role: "admin",
    updatedAt: new Date(),
  });
}

async function upsertMenu(restaurantId: string) {
  const db = getDb();
  const seed = defaultRestaurantSeed;

  for (const category of seed.menuCategories) {
    await db
      .insert(menuCategories)
      .values({
        restaurantId,
        ...category,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [menuCategories.restaurantId, menuCategories.slug],
        set: {
          name: category.name,
          description: category.description,
          sortOrder: category.sortOrder,
          isFeatured: category.isFeatured,
          updatedAt: new Date(),
        },
      });
  }

  const categoryRows = await db
    .select()
    .from(menuCategories)
    .where(eq(menuCategories.restaurantId, restaurantId));
  const categoryMap = new Map(
    categoryRows.map((category) => [category.slug, category.id]),
  );

  for (const item of seed.menuItems) {
    const categoryId = categoryMap.get(item.categorySlug);

    if (!categoryId) {
      continue;
    }

    await db
      .insert(menuItems)
      .values({
        restaurantId,
        categoryId,
        name: item.name,
        slug: item.slug,
        description: item.description,
        price: item.price,
        image: item.image,
        tags: item.tags,
        dietaryNotes: item.dietaryNotes,
        prepMinutes: item.prepMinutes,
        spiceLevel: item.spiceLevel,
        isAvailable: item.isAvailable,
        isFeatured: item.isFeatured,
        sortOrder: item.sortOrder,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [menuItems.restaurantId, menuItems.slug],
        set: {
          categoryId,
          name: item.name,
          description: item.description,
          price: item.price,
          image: item.image,
          tags: item.tags,
          dietaryNotes: item.dietaryNotes,
          prepMinutes: item.prepMinutes,
          spiceLevel: item.spiceLevel,
          isAvailable: item.isAvailable,
          isFeatured: item.isFeatured,
          sortOrder: item.sortOrder,
          updatedAt: new Date(),
        },
      });
  }
}

async function upsertContent(restaurantId: string) {
  const db = getDb();
  const seed = defaultRestaurantSeed;

  for (const post of seed.blogPosts) {
    await db
      .insert(blogPosts)
      .values({
        restaurantId,
        ...post,
        isPublished: true,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [blogPosts.restaurantId, blogPosts.slug],
        set: {
          title: post.title,
          excerpt: post.excerpt,
          content: post.content,
          coverImage: post.coverImage,
          authorName: post.authorName,
          readTimeMinutes: post.readTimeMinutes,
          isPublished: true,
          publishedAt: post.publishedAt,
          updatedAt: new Date(),
        },
      });
  }

  for (const event of seed.events) {
    await db
      .insert(events)
      .values({
        restaurantId,
        ...event,
        isPublished: true,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [events.restaurantId, events.slug],
        set: {
          title: event.title,
          excerpt: event.excerpt,
          description: event.description,
          coverImage: event.coverImage,
          venue: event.venue,
          startsAt: event.startsAt,
          endsAt: event.endsAt,
          capacity: event.capacity,
          ticketLabel: event.ticketLabel,
          isPublished: true,
          updatedAt: new Date(),
        },
      });
  }

  for (const item of seed.announcements) {
    const existing = await db
      .select()
      .from(announcements)
      .where(
        and(
          eq(announcements.restaurantId, restaurantId),
          eq(announcements.title, item.title),
        ),
      )
      .limit(1);

    if (existing[0]) {
      await db
        .update(announcements)
        .set({
          body: item.body,
          tone: item.tone,
          ctaLabel: item.ctaLabel,
          ctaHref: item.ctaHref,
          startsAt: item.startsAt,
          endsAt: item.endsAt,
          isPinned: item.isPinned,
          isPublished: true,
          updatedAt: new Date(),
        })
        .where(eq(announcements.id, existing[0].id));
    } else {
      await db.insert(announcements).values({
        restaurantId,
        ...item,
        isPublished: true,
        updatedAt: new Date(),
      });
    }
  }
}

async function upsertOperationsData(restaurantId: string) {
  const db = getDb();
  const seed = defaultRestaurantSeed;

  for (const item of seed.inventory) {
    const existing = await db
      .select()
      .from(inventory)
      .where(
        and(eq(inventory.restaurantId, restaurantId), eq(inventory.name, item.name)),
      )
      .limit(1);

    if (existing[0]) {
      await db
        .update(inventory)
        .set({ ...item, updatedAt: new Date() })
        .where(eq(inventory.id, existing[0].id));
    } else {
      await db.insert(inventory).values({
        restaurantId,
        ...item,
        updatedAt: new Date(),
      });
    }
  }

  for (const member of seed.staff) {
    const existing = await db
      .select()
      .from(staff)
      .where(and(eq(staff.restaurantId, restaurantId), eq(staff.email, member.email)))
      .limit(1);

    if (existing[0]) {
      await db
        .update(staff)
        .set({ ...member, updatedAt: new Date() })
        .where(eq(staff.id, existing[0].id));
    } else {
      await db.insert(staff).values({
        restaurantId,
        ...member,
        updatedAt: new Date(),
      });
    }
  }

  for (const report of seed.reports) {
    await db
      .insert(dailyReports)
      .values({
        restaurantId,
        ...report,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [dailyReports.restaurantId, dailyReports.reportDate],
        set: {
          revenue: report.revenue,
          ordersCount: report.ordersCount,
          coversCount: report.coversCount,
          laborCost: report.laborCost,
          wasteCost: report.wasteCost,
          notes: report.notes,
          updatedAt: new Date(),
        },
      });
  }
}

async function insertDemoActivityIfEmpty(restaurantId: string) {
  const db = getDb();
  const seed = defaultRestaurantSeed;

  const [existingReservation] = await db
    .select()
    .from(reservations)
    .where(eq(reservations.restaurantId, restaurantId))
    .limit(1);

  if (!existingReservation) {
    await db.insert(reservations).values(
      seed.reservations.map((reservation) => ({
        restaurantId,
        ...reservation,
        updatedAt: new Date(),
      })),
    );
  }

  const [existingAttendance] = await db
    .select()
    .from(attendance)
    .where(eq(attendance.restaurantId, restaurantId))
    .limit(1);

  if (!existingAttendance) {
    const staffRows = await db
      .select()
      .from(staff)
      .where(eq(staff.restaurantId, restaurantId));
    const staffMap = new Map(staffRows.map((member) => [member.email, member.id]));

    await db.insert(attendance).values(
      seed.attendance
        .map((entry) => {
          const staffId = staffMap.get(entry.staffEmail);

          if (!staffId) {
            return null;
          }

          return {
            restaurantId,
            staffId,
            shiftDate: entry.shiftDate,
            status: entry.status,
            clockIn: entry.clockIn,
            clockOut: entry.clockOut,
            notes: entry.notes,
          };
        })
        .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry)),
    );
  }

  const [existingOrder] = await db
    .select()
    .from(orders)
    .where(eq(orders.restaurantId, restaurantId))
    .limit(1);

  if (!existingOrder) {
    const itemRows = await db
      .select()
      .from(menuItems)
      .where(eq(menuItems.restaurantId, restaurantId));
    const itemMap = new Map(itemRows.map((item) => [item.slug, item]));

    for (const entry of seed.orders) {
      const [order] = await db
        .insert(orders)
        .values({
          restaurantId,
          orderNumber: entry.orderNumber,
          status: entry.status,
          serviceType: entry.serviceType,
          customerName: entry.customerName,
          customerPhone: entry.customerPhone,
          customerEmail: entry.customerEmail,
          notes: entry.notes,
          tableLabel: entry.tableLabel,
          subtotal: entry.subtotal,
          serviceFee: entry.serviceFee,
          total: entry.total,
          currency: seed.restaurant.currency,
          placedAt: entry.placedAt,
          updatedAt: new Date(),
        })
        .onConflictDoNothing()
        .returning();

      if (!order) {
        continue;
      }

      await db.insert(orderItems).values(
        entry.items.map((item) => ({
          restaurantId,
          orderId: order.id,
          menuItemId: itemMap.get(item.menuItemSlug)?.id ?? null,
          itemName: itemMap.get(item.menuItemSlug)?.name ?? item.menuItemSlug,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.unitPrice * item.quantity,
        })),
      );
    }
  }
}

async function main() {
  const restaurant = await upsertRestaurant();

  await upsertAdmin(restaurant.id);
  await upsertMenu(restaurant.id);
  await upsertContent(restaurant.id);
  await upsertOperationsData(restaurant.id);
  await insertDemoActivityIfEmpty(restaurant.id);

  console.log("Rest-Up database bootstrap completed.");
  console.log(`Restaurant: ${defaultRestaurantSeed.restaurant.name}`);
  console.log(`Admin email: ${defaultRestaurantSeed.admin.email}`);
  console.log(`Admin password: ${defaultRestaurantSeed.admin.password}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
