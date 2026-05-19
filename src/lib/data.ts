import { cache } from "react";
import { and, asc, desc, eq, lte, gte, sql } from "drizzle-orm";
import { startOfDay, endOfDay, subDays } from "date-fns";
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
  orderItems,
  orders,
  reservations,
  restaurants,
  staff,
  users,
} from "@/lib/db/schema";
import { isDatabaseConfigured } from "@/lib/env";
import { defaultRestaurantSeed } from "@/lib/seed-data";
import { sumBy } from "@/lib/utils";

const fallbackRestaurant = {
  id: "restaurant-rest-up-client",
  ...defaultRestaurantSeed.restaurant,
  createdAt: new Date("2026-04-01T15:00:00.000Z"),
  updatedAt: new Date("2026-04-21T15:00:00.000Z"),
};

const fallbackCategories = defaultRestaurantSeed.menuCategories.map((category) => ({
  id: `category-${category.slug}`,
  restaurantId: fallbackRestaurant.id,
  ...category,
  createdAt: new Date("2026-04-01T15:00:00.000Z"),
  updatedAt: new Date("2026-04-21T15:00:00.000Z"),
}));

const fallbackItems = defaultRestaurantSeed.menuItems.map((item) => ({
  id: `item-${item.slug}`,
  restaurantId: fallbackRestaurant.id,
  categoryId: `category-${item.categorySlug}`,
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
  createdAt: new Date("2026-04-01T15:00:00.000Z"),
  updatedAt: new Date("2026-04-21T15:00:00.000Z"),
}));

const fallbackBlogPosts = defaultRestaurantSeed.blogPosts.map((post) => ({
  id: `post-${post.slug}`,
  restaurantId: fallbackRestaurant.id,
  ...post,
  isPublished: true,
  createdAt: post.publishedAt,
  updatedAt: post.publishedAt,
}));

const fallbackAnnouncements = defaultRestaurantSeed.announcements.map(
  (announcement) => ({
    id: `announcement-${announcement.title.toLowerCase().replace(/\s+/g, "-")}`,
    restaurantId: fallbackRestaurant.id,
    ...announcement,
    isPublished: true,
    createdAt: announcement.startsAt,
    updatedAt: announcement.startsAt,
  }),
);

const fallbackEvents = defaultRestaurantSeed.events.map((event) => ({
  id: `event-${event.slug}`,
  restaurantId: fallbackRestaurant.id,
  ...event,
  isPublished: true,
  createdAt: event.startsAt,
  updatedAt: event.startsAt,
}));

const fallbackInventory = defaultRestaurantSeed.inventory.map((item, index) => ({
  id: `inventory-${index + 1}`,
  restaurantId: fallbackRestaurant.id,
  ...item,
  createdAt: item.lastRestockedAt,
  updatedAt: item.lastRestockedAt,
}));

const fallbackStaff = defaultRestaurantSeed.staff.map((member, index) => ({
  id: `staff-${index + 1}`,
  restaurantId: fallbackRestaurant.id,
  ...member,
  createdAt: new Date("2026-04-01T15:00:00.000Z"),
  updatedAt: new Date("2026-04-21T15:00:00.000Z"),
}));

const fallbackAttendance = defaultRestaurantSeed.attendance.map((entry, index) => ({
  id: `attendance-${index + 1}`,
  restaurantId: fallbackRestaurant.id,
  staffId:
    fallbackStaff.find((member) => member.email === entry.staffEmail)?.id ??
    "unknown",
  shiftDate: entry.shiftDate,
  status: entry.status,
  clockIn: entry.clockIn,
  clockOut: entry.clockOut,
  notes: entry.notes,
  createdAt: entry.clockIn ?? new Date("2026-04-21T15:00:00.000Z"),
}));

const fallbackReservations = defaultRestaurantSeed.reservations.map(
  (reservation, index) => ({
    id: `reservation-${index + 1}`,
    restaurantId: fallbackRestaurant.id,
    ...reservation,
    createdAt: reservation.reservationAt,
    updatedAt: reservation.reservationAt,
  }),
);

const fallbackReports = defaultRestaurantSeed.reports.map((report, index) => ({
  id: `report-${index + 1}`,
  restaurantId: fallbackRestaurant.id,
  ...report,
  createdAt: new Date(`${report.reportDate}T23:00:00.000Z`),
  updatedAt: new Date(`${report.reportDate}T23:00:00.000Z`),
}));

const fallbackOrders = defaultRestaurantSeed.orders.map((order, index) => ({
  id: `order-${index + 1}`,
  restaurantId: fallbackRestaurant.id,
  ...order,
  currency: fallbackRestaurant.currency,
  fulfilledAt: null,
  createdAt: order.placedAt,
  updatedAt: order.placedAt,
}));

const fallbackOrderItems = defaultRestaurantSeed.orders.flatMap((order, orderIndex) =>
  order.items.map((item, itemIndex) => {
    const menuItem = fallbackItems.find((menuItem) => menuItem.slug === item.menuItemSlug);

    return {
      id: `order-item-${orderIndex + 1}-${itemIndex + 1}`,
      restaurantId: fallbackRestaurant.id,
      orderId: `order-${orderIndex + 1}`,
      menuItemId: menuItem?.id ?? null,
      itemName: menuItem?.name ?? item.menuItemSlug,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.unitPrice * item.quantity,
      notes: null,
      createdAt: order.placedAt,
    };
  }),
);

const fallbackUser = {
  id: "user-rest-up-client",
  restaurantId: fallbackRestaurant.id,
  fullName: defaultRestaurantSeed.admin.fullName,
  email: defaultRestaurantSeed.admin.email,
  role: "admin",
  createdAt: new Date("2026-04-01T15:00:00.000Z"),
  updatedAt: new Date("2026-04-21T15:00:00.000Z"),
};

function buildMenuGroups(
  categories: typeof fallbackCategories,
  items: typeof fallbackItems,
) {
  return categories
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map((category) => ({
      ...category,
      items: items
        .filter((item) => item.categoryId === category.id)
        .sort((left, right) => left.sortOrder - right.sortOrder),
    }));
}

function buildDashboardSnapshot() {
  const recentReports = [...fallbackReports].sort((left, right) =>
    left.reportDate < right.reportDate ? -1 : 1,
  );
  const latestReport = recentReports[recentReports.length - 1];
  const topSelling = Object.values(
    fallbackOrderItems.reduce<
      Record<
        string,
        { name: string; quantity: number; revenue: number; menuItemId: string | null }
      >
    >((accumulator, item) => {
      const current = accumulator[item.itemName] ?? {
        name: item.itemName,
        quantity: 0,
        revenue: 0,
        menuItemId: item.menuItemId,
      };

      current.quantity += item.quantity;
      current.revenue += item.totalPrice;
      accumulator[item.itemName] = current;

      return accumulator;
    }, {}),
  )
    .sort((left, right) => right.quantity - left.quantity)
    .slice(0, 5);

  const activeTables = fallbackOrders.filter(
    (order) =>
      order.serviceType === "dine-in" &&
      ["pending", "preparing", "served"].includes(order.status),
  ).length;

  return {
    metrics: {
      revenue: latestReport?.revenue ?? 0,
      orders: latestReport?.ordersCount ?? 0,
      activeTables,
      staffOnDuty: fallbackStaff.filter((member) => member.isOnDuty).length,
    },
    salesTrend: recentReports.map((report) => ({
      label: report.reportDate.slice(5),
      revenue: report.revenue,
      orders: report.ordersCount,
      covers: report.coversCount,
    })),
    alerts: fallbackInventory
      .filter((item) => item.inStock <= item.reorderLevel)
      .map((item) => ({
        id: item.id,
        title: `${item.name} is at reorder level`,
        detail: `${item.inStock} ${item.unit} left. Supplier: ${item.supplier ?? "Unassigned"}.`,
      })),
    topSelling,
  };
}

function getFallbackRestaurant(slug: string) {
  return slug === fallbackRestaurant.slug ? fallbackRestaurant : null;
}

const getRestaurantRecordBySlug = cache(async (slug: string) => {
  if (!isDatabaseConfigured()) {
    return getFallbackRestaurant(slug);
  }

  const db = getDb();
  const [restaurant] = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.slug, slug))
    .limit(1);

  return restaurant ?? null;
});

export async function getRestaurantById(restaurantId: string) {
  if (!isDatabaseConfigured()) {
    return restaurantId === fallbackRestaurant.id ? fallbackRestaurant : null;
  }

  const db = getDb();
  const [restaurant] = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.id, restaurantId))
    .limit(1);

  return restaurant ?? null;
}

export async function getRestaurantBySlug(slug: string) {
  return getRestaurantRecordBySlug(slug);
}

export const getShellData = cache(async (slug: string) => {
  const restaurant = await getRestaurantRecordBySlug(slug);

  if (!restaurant) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return {
      restaurant,
      announcements: [...fallbackAnnouncements].sort(
        (left, right) => Number(right.isPinned) - Number(left.isPinned),
      ),
    };
  }

  const db = getDb();
  const publishedAnnouncements = await db
    .select()
    .from(announcements)
    .where(eq(announcements.restaurantId, restaurant.id))
    .orderBy(desc(announcements.isPinned), desc(announcements.createdAt));

  return {
    restaurant,
    announcements: publishedAnnouncements,
  };
});

export const getPublicSiteData = cache(async (slug: string) => {
  const restaurant = await getRestaurantRecordBySlug(slug);

  if (!restaurant) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return {
      restaurant,
      gallery: fallbackRestaurant.gallery,
      categories: buildMenuGroups(fallbackCategories, fallbackItems),
      featuredItems: fallbackItems.filter((item) => item.isFeatured).slice(0, 4),
      announcements: [...fallbackAnnouncements].sort((left, right) =>
        Number(right.isPinned) - Number(left.isPinned),
      ),
      events: [...fallbackEvents].sort((left, right) =>
        left.startsAt > right.startsAt ? 1 : -1,
      ),
      latestPosts: [...fallbackBlogPosts].sort((left, right) =>
        left.publishedAt! < right.publishedAt! ? 1 : -1,
      ),
    };
  }

  const db = getDb();

  const [categories, items, publishedAnnouncements, publishedEvents, publishedPosts] =
    await Promise.all([
      db
        .select()
        .from(menuCategories)
        .where(eq(menuCategories.restaurantId, restaurant.id))
        .orderBy(asc(menuCategories.sortOrder)),
      db
        .select()
        .from(menuItems)
        .where(eq(menuItems.restaurantId, restaurant.id))
        .orderBy(asc(menuItems.sortOrder)),
      db
        .select()
        .from(announcements)
        .where(eq(announcements.restaurantId, restaurant.id))
        .orderBy(desc(announcements.isPinned), desc(announcements.createdAt)),
      db
        .select()
        .from(events)
        .where(eq(events.restaurantId, restaurant.id))
        .orderBy(asc(events.startsAt)),
      db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.restaurantId, restaurant.id))
        .orderBy(desc(blogPosts.publishedAt)),
    ]);

  return {
    restaurant,
    gallery: restaurant.gallery,
    categories: buildMenuGroups(categories, items),
    featuredItems: items.filter((item) => item.isFeatured).slice(0, 4),
    announcements: publishedAnnouncements,
    events: publishedEvents,
    latestPosts: publishedPosts,
  };
}

export async function getMenuData(slug: string) {
  const siteData = await getPublicSiteData(slug);

  if (!siteData) {
    return null;
  }

  return {
    restaurant: siteData.restaurant,
    categories: siteData.categories,
  };
}

export async function getBlogListData(slug: string) {
  const restaurant = await getRestaurantRecordBySlug(slug);

  if (!restaurant) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return {
      restaurant,
      posts: [...fallbackBlogPosts].sort((left, right) =>
        left.publishedAt! < right.publishedAt! ? 1 : -1,
      ),
    };
  }

  const db = getDb();
  const posts = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.restaurantId, restaurant.id))
    .orderBy(desc(blogPosts.publishedAt));

  return { restaurant, posts };
}

export async function getBlogPostData(slug: string, postSlug: string) {
  const listData = await getBlogListData(slug);

  if (!listData) {
    return null;
  }

  const post = listData.posts.find((entry) => entry.slug === postSlug) ?? null;

  if (!post) {
    return null;
  }

  return {
    restaurant: listData.restaurant,
    post,
    relatedPosts: listData.posts.filter((entry) => entry.slug !== postSlug).slice(0, 2),
  };
}

export async function getAnnouncementsData(slug: string) {
  const siteData = await getPublicSiteData(slug);

  if (!siteData) {
    return null;
  }

  return {
    restaurant: siteData.restaurant,
    announcements: siteData.announcements,
  };
}

export async function getEventsData(slug: string) {
  const siteData = await getPublicSiteData(slug);

  if (!siteData) {
    return null;
  }

  return {
    restaurant: siteData.restaurant,
    events: siteData.events,
  };
}

export async function getEventData(slug: string, eventSlug: string) {
  const eventsData = await getEventsData(slug);

  if (!eventsData) {
    return null;
  }

  const event = eventsData.events.find((entry) => entry.slug === eventSlug) ?? null;

  if (!event) {
    return null;
  }

  return {
    restaurant: eventsData.restaurant,
    event,
    relatedEvents: eventsData.events
      .filter((entry) => entry.slug !== eventSlug)
      .slice(0, 2),
  };
}

export async function getContactData(slug: string) {
  const restaurant = await getRestaurantRecordBySlug(slug);

  if (!restaurant) {
    return null;
  }

  return {
    restaurant,
    hours: restaurant.hours,
  };
}

export async function getReservationPageData(slug: string) {
  const restaurant = await getRestaurantRecordBySlug(slug);

  if (!restaurant) {
    return null;
  }

  const upcomingEvents =
    (await getEventsData(slug))?.events.slice(0, 2) ?? [];

  return {
    restaurant,
    hours: restaurant.hours,
    upcomingEvents,
  };
}

export async function getOrderPageData(slug: string) {
  const menuData = await getMenuData(slug);

  if (!menuData) {
    return null;
  }

  return menuData;
}

export async function getAdminRestaurant(restaurantId: string) {
  return getRestaurantById(restaurantId);
}

export async function getAdminDashboardData(restaurantId: string) {
  const restaurant = await getRestaurantById(restaurantId);

  if (!restaurant) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return {
      restaurant,
      ...buildDashboardSnapshot(),
      recentOrders: [...fallbackOrders].sort((left, right) =>
        left.placedAt < right.placedAt ? 1 : -1,
      ),
      recentReservations: [...fallbackReservations].sort((left, right) =>
        left.reservationAt < right.reservationAt ? 1 : -1,
      ),
      onDutyStaff: fallbackStaff.filter((member) => member.isOnDuty),
    };
  }

  const db = getDb();
  const todayStart = startOfDay(new Date());
  const todayEnd = endOfDay(new Date());

  const [recentOrders, recentReservations, onDutyStaff, lowStockItems, salesTrend, topSelling] =
    await Promise.all([
      db
        .select()
        .from(orders)
        .where(eq(orders.restaurantId, restaurantId))
        .orderBy(desc(orders.placedAt))
        .limit(8),
      db
        .select()
        .from(reservations)
        .where(eq(reservations.restaurantId, restaurantId))
        .orderBy(desc(reservations.reservationAt))
        .limit(8),
      db
        .select()
        .from(staff)
        .where(eq(staff.restaurantId, restaurantId))
        .orderBy(asc(staff.fullName)),
      db
        .select()
        .from(inventory)
        .where(eq(inventory.restaurantId, restaurantId))
        .orderBy(asc(inventory.name)),
      db
        .select()
        .from(dailyReports)
        .where(gte(dailyReports.reportDate, subDays(new Date(), 7).toISOString().slice(0, 10)))
        .orderBy(asc(dailyReports.reportDate)),
      db
        .select({
          name: orderItems.itemName,
          quantity: sql<number>`sum(${orderItems.quantity})`,
          revenue: sql<number>`sum(${orderItems.totalPrice})`,
        })
        .from(orderItems)
        .where(eq(orderItems.restaurantId, restaurantId))
        .groupBy(orderItems.itemName)
        .orderBy(sql`sum(${orderItems.quantity}) desc`)
        .limit(5),
    ]);

  const [revenueSummary] = await db
    .select({
      revenue: sql<number>`coalesce(sum(${orders.total}), 0)`,
      ordersCount: sql<number>`count(*)`,
    })
    .from(orders)
    .where(eq(orders.restaurantId, restaurantId));

  const [activeTablesCount] = await db
    .select({
      count: sql<number>`count(*)`,
    })
    .from(reservations)
    .where(
      and(
        eq(reservations.restaurantId, restaurantId),
        gte(reservations.reservationAt, todayStart),
        lte(reservations.reservationAt, todayEnd),
      ),
    );

  const alerts = lowStockItems
    .filter((item) => item.inStock <= item.reorderLevel)
    .map((item) => ({
      id: item.id,
      title: `${item.name} is at reorder level`,
      detail: `${item.inStock} ${item.unit} left. Supplier: ${item.supplier ?? "Unassigned"}.`,
    }));

  return {
    restaurant,
    metrics: {
      revenue: revenueSummary?.revenue ?? 0,
      orders: revenueSummary?.ordersCount ?? 0,
      activeTables: activeTablesCount?.count ?? 0,
      staffOnDuty: onDutyStaff.filter((member) => member.isOnDuty).length,
    },
    salesTrend: salesTrend.map((entry) => ({
      label: entry.reportDate.slice(5),
      revenue: entry.revenue,
      orders: entry.ordersCount,
      covers: entry.coversCount,
    })),
    alerts,
    topSelling,
    recentOrders,
    recentReservations,
    onDutyStaff: onDutyStaff.filter((member) => member.isOnDuty),
  };
}

export async function getAdminOrdersData(restaurantId: string) {
  const restaurant = await getRestaurantById(restaurantId);

  if (!restaurant) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return {
      restaurant,
      orders: [...fallbackOrders].sort((left, right) =>
        left.placedAt < right.placedAt ? 1 : -1,
      ),
      orderItems: fallbackOrderItems,
    };
  }

  const db = getDb();
  const [orderList, itemList] = await Promise.all([
    db
      .select()
      .from(orders)
      .where(eq(orders.restaurantId, restaurantId))
      .orderBy(desc(orders.placedAt)),
    db
      .select()
      .from(orderItems)
      .where(eq(orderItems.restaurantId, restaurantId))
      .orderBy(desc(orderItems.createdAt)),
  ]);

  return {
    restaurant,
    orders: orderList,
    orderItems: itemList,
  };
}

export async function getAdminReservationsData(restaurantId: string) {
  const restaurant = await getRestaurantById(restaurantId);

  if (!restaurant) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return {
      restaurant,
      reservations: [...fallbackReservations].sort((left, right) =>
        left.reservationAt < right.reservationAt ? 1 : -1,
      ),
    };
  }

  const db = getDb();
  const reservationList = await db
    .select()
    .from(reservations)
    .where(eq(reservations.restaurantId, restaurantId))
    .orderBy(desc(reservations.reservationAt));

  return { restaurant, reservations: reservationList };
}

export async function getAdminMenuData(restaurantId: string) {
  const restaurant = await getRestaurantById(restaurantId);

  if (!restaurant) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return {
      restaurant,
      categories: fallbackCategories,
      items: fallbackItems,
    };
  }

  const db = getDb();
  const [categories, items] = await Promise.all([
    db
      .select()
      .from(menuCategories)
      .where(eq(menuCategories.restaurantId, restaurantId))
      .orderBy(asc(menuCategories.sortOrder)),
    db
      .select()
      .from(menuItems)
      .where(eq(menuItems.restaurantId, restaurantId))
      .orderBy(asc(menuItems.sortOrder)),
  ]);

  return { restaurant, categories, items };
}

export async function getAdminInventoryData(restaurantId: string) {
  const restaurant = await getRestaurantById(restaurantId);

  if (!restaurant) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return { restaurant, items: fallbackInventory };
  }

  const db = getDb();
  const items = await db
    .select()
    .from(inventory)
    .where(eq(inventory.restaurantId, restaurantId))
    .orderBy(asc(inventory.name));

  return { restaurant, items };
}

export async function getAdminStaffData(restaurantId: string) {
  const restaurant = await getRestaurantById(restaurantId);

  if (!restaurant) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return {
      restaurant,
      staff: fallbackStaff,
      attendance: fallbackAttendance,
    };
  }

  const db = getDb();
  const [team, attendanceEntries] = await Promise.all([
    db
      .select()
      .from(staff)
      .where(eq(staff.restaurantId, restaurantId))
      .orderBy(asc(staff.fullName)),
    db
      .select()
      .from(attendance)
      .where(eq(attendance.restaurantId, restaurantId))
      .orderBy(desc(attendance.shiftDate)),
  ]);

  return {
    restaurant,
    staff: team,
    attendance: attendanceEntries,
  };
}

export async function getAdminReportsData(restaurantId: string) {
  const restaurant = await getRestaurantById(restaurantId);

  if (!restaurant) {
    return null;
  }

  const reports = !isDatabaseConfigured()
    ? [...fallbackReports].sort((left, right) =>
        left.reportDate < right.reportDate ? 1 : -1,
      )
    : await getDb()
        .select()
        .from(dailyReports)
        .where(eq(dailyReports.restaurantId, restaurantId))
        .orderBy(desc(dailyReports.reportDate));

  const weekly = reports.slice(0, 7);
  const monthly = reports.slice(0, 30);

  return {
    restaurant,
    reports,
    weeklySummary: {
      revenue: sumBy(weekly, (item) => item.revenue),
      orders: sumBy(weekly, (item) => item.ordersCount),
      covers: sumBy(weekly, (item) => item.coversCount),
      labor: sumBy(weekly, (item) => item.laborCost),
      waste: sumBy(weekly, (item) => item.wasteCost),
    },
    monthlySummary: {
      revenue: sumBy(monthly, (item) => item.revenue),
      orders: sumBy(monthly, (item) => item.ordersCount),
      covers: sumBy(monthly, (item) => item.coversCount),
      labor: sumBy(monthly, (item) => item.laborCost),
      waste: sumBy(monthly, (item) => item.wasteCost),
    },
  };
}

export async function getAdminContentData(restaurantId: string) {
  const restaurant = await getRestaurantById(restaurantId);

  if (!restaurant) {
    return null;
  }

  if (!isDatabaseConfigured()) {
    return {
      restaurant,
      posts: fallbackBlogPosts,
      announcements: fallbackAnnouncements,
      events: fallbackEvents,
    };
  }

  const db = getDb();
  const [postList, announcementList, eventList] = await Promise.all([
    db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.restaurantId, restaurantId))
      .orderBy(desc(blogPosts.publishedAt)),
    db
      .select()
      .from(announcements)
      .where(eq(announcements.restaurantId, restaurantId))
      .orderBy(desc(announcements.createdAt)),
    db
      .select()
      .from(events)
      .where(eq(events.restaurantId, restaurantId))
      .orderBy(desc(events.startsAt)),
  ]);

  return {
    restaurant,
    posts: postList,
    announcements: announcementList,
    events: eventList,
  };
}

export async function getAdminUserByEmail(email: string) {
  if (!isDatabaseConfigured()) {
    return email === fallbackUser.email ? fallbackUser : null;
  }

  const db = getDb();
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  return user ?? null;
}

export async function getTodayReservationsCount(restaurantId: string) {
  if (!isDatabaseConfigured()) {
    return fallbackReservations.length;
  }

  const db = getDb();
  const todayStart = startOfDay(new Date());
  const todayEnd = endOfDay(new Date());

  const [result] = await db
    .select({
      count: sql<number>`count(*)`,
    })
    .from(reservations)
    .where(
      and(
        eq(reservations.restaurantId, restaurantId),
        gte(reservations.reservationAt, todayStart),
        lte(reservations.reservationAt, todayEnd),
      ),
    );

  return result?.count ?? 0;
}
