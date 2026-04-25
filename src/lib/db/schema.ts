import {
  boolean,
  date,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { DiningHour, RestaurantTheme } from "@/lib/types";

export const restaurants = pgTable(
  "restaurants",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull(),
    name: varchar("name", { length: 180 }).notNull(),
    tagline: text("tagline").notNull(),
    description: text("description").notNull(),
    address: text("address").notNull(),
    phone: varchar("phone", { length: 40 }).notNull(),
    email: varchar("email", { length: 180 }).notNull(),
    currency: varchar("currency", { length: 12 }).notNull().default("USD"),
    reservationLeadTimeHours: integer("reservation_lead_time_hours")
      .notNull()
      .default(2),
    heroImage: text("hero_image").notNull(),
    gallery: jsonb("gallery").$type<string[]>().notNull(),
    hours: jsonb("hours").$type<DiningHour[]>().notNull(),
    theme: jsonb("theme").$type<RestaurantTheme>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("restaurants_slug_idx").on(table.slug),
  }),
);

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    fullName: varchar("full_name", { length: 180 }).notNull(),
    email: varchar("email", { length: 180 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    role: varchar("role", { length: 40 }).notNull().default("admin"),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    emailIdx: uniqueIndex("users_email_idx").on(table.email),
    restaurantIdx: uniqueIndex("users_restaurant_id_idx").on(table.restaurantId),
  }),
);

export const menuCategories = pgTable(
  "menu_categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 140 }).notNull(),
    slug: varchar("slug", { length: 160 }).notNull(),
    description: text("description").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    isFeatured: boolean("is_featured").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("menu_categories_restaurant_slug_idx").on(
      table.restaurantId,
      table.slug,
    ),
  }),
);

export const menuItems = pgTable(
  "menu_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => menuCategories.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 180 }).notNull(),
    slug: varchar("slug", { length: 180 }).notNull(),
    description: text("description").notNull(),
    price: numeric("price", { precision: 10, scale: 2, mode: "number" })
      .notNull(),
    image: text("image").notNull(),
    tags: jsonb("tags").$type<string[]>().notNull(),
    dietaryNotes: jsonb("dietary_notes").$type<string[]>().notNull(),
    prepMinutes: integer("prep_minutes").notNull().default(10),
    spiceLevel: integer("spice_level").notNull().default(0),
    isAvailable: boolean("is_available").notNull().default(true),
    isFeatured: boolean("is_featured").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("menu_items_restaurant_slug_idx").on(
      table.restaurantId,
      table.slug,
    ),
  }),
);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    orderNumber: varchar("order_number", { length: 40 }).notNull(),
    status: varchar("status", { length: 40 }).notNull().default("pending"),
    serviceType: varchar("service_type", { length: 40 })
      .notNull()
      .default("pickup"),
    customerName: varchar("customer_name", { length: 180 }).notNull(),
    customerPhone: varchar("customer_phone", { length: 50 }).notNull(),
    customerEmail: varchar("customer_email", { length: 180 }),
    notes: text("notes"),
    tableLabel: varchar("table_label", { length: 32 }),
    subtotal: numeric("subtotal", { precision: 10, scale: 2, mode: "number" })
      .notNull(),
    serviceFee: numeric("service_fee", {
      precision: 10,
      scale: 2,
      mode: "number",
    })
      .notNull()
      .default(0),
    total: numeric("total", { precision: 10, scale: 2, mode: "number" })
      .notNull(),
    currency: varchar("currency", { length: 12 }).notNull().default("USD"),
    placedAt: timestamp("placed_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    fulfilledAt: timestamp("fulfilled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    orderNumberIdx: uniqueIndex("orders_order_number_idx").on(table.orderNumber),
  }),
);

export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .notNull()
    .references(() => restaurants.id, { onDelete: "cascade" }),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  menuItemId: uuid("menu_item_id").references(() => menuItems.id, {
    onDelete: "set null",
  }),
  itemName: varchar("item_name", { length: 180 }).notNull(),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: numeric("unit_price", {
    precision: 10,
    scale: 2,
    mode: "number",
  }).notNull(),
  totalPrice: numeric("total_price", {
    precision: 10,
    scale: 2,
    mode: "number",
  }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const reservations = pgTable("reservations", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .notNull()
    .references(() => restaurants.id, { onDelete: "cascade" }),
  guestName: varchar("guest_name", { length: 180 }).notNull(),
  guestEmail: varchar("guest_email", { length: 180 }),
  guestPhone: varchar("guest_phone", { length: 50 }).notNull(),
  partySize: integer("party_size").notNull(),
  reservationAt: timestamp("reservation_at", { withTimezone: true }).notNull(),
  status: varchar("status", { length: 40 }).notNull().default("pending"),
  seatingPreference: varchar("seating_preference", { length: 80 }),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const inventory = pgTable("inventory", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .notNull()
    .references(() => restaurants.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 180 }).notNull(),
  unit: varchar("unit", { length: 40 }).notNull(),
  inStock: numeric("in_stock", { precision: 10, scale: 2, mode: "number" }).notNull(),
  parLevel: numeric("par_level", { precision: 10, scale: 2, mode: "number" }).notNull(),
  reorderLevel: numeric("reorder_level", {
    precision: 10,
    scale: 2,
    mode: "number",
  }).notNull(),
  supplier: varchar("supplier", { length: 180 }),
  costPerUnit: numeric("cost_per_unit", {
    precision: 10,
    scale: 2,
    mode: "number",
  }),
  lastRestockedAt: timestamp("last_restocked_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const staff = pgTable("staff", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .notNull()
    .references(() => restaurants.id, { onDelete: "cascade" }),
  fullName: varchar("full_name", { length: 180 }).notNull(),
  email: varchar("email", { length: 180 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  role: varchar("role", { length: 120 }).notNull(),
  shiftLabel: varchar("shift_label", { length: 120 }).notNull(),
  hourlyRate: numeric("hourly_rate", {
    precision: 10,
    scale: 2,
    mode: "number",
  }),
  isOnDuty: boolean("is_on_duty").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const attendance = pgTable("attendance", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .notNull()
    .references(() => restaurants.id, { onDelete: "cascade" }),
  staffId: uuid("staff_id")
    .notNull()
    .references(() => staff.id, { onDelete: "cascade" }),
  shiftDate: date("shift_date", { mode: "string" }).notNull(),
  status: varchar("status", { length: 40 }).notNull().default("clocked-in"),
  clockIn: timestamp("clock_in", { withTimezone: true }),
  clockOut: timestamp("clock_out", { withTimezone: true }),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const blogPosts = pgTable(
  "blog_posts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 220 }).notNull(),
    slug: varchar("slug", { length: 240 }).notNull(),
    excerpt: text("excerpt").notNull(),
    content: text("content").notNull(),
    coverImage: text("cover_image").notNull(),
    authorName: varchar("author_name", { length: 140 }).notNull(),
    readTimeMinutes: integer("read_time_minutes").notNull().default(4),
    isPublished: boolean("is_published").notNull().default(true),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("blog_posts_restaurant_slug_idx").on(
      table.restaurantId,
      table.slug,
    ),
  }),
);

export const announcements = pgTable("announcements", {
  id: uuid("id").defaultRandom().primaryKey(),
  restaurantId: uuid("restaurant_id")
    .notNull()
    .references(() => restaurants.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 220 }).notNull(),
  body: text("body").notNull(),
  tone: varchar("tone", { length: 60 }).notNull().default("info"),
  ctaLabel: varchar("cta_label", { length: 120 }),
  ctaHref: text("cta_href"),
  startsAt: timestamp("starts_at", { withTimezone: true }),
  endsAt: timestamp("ends_at", { withTimezone: true }),
  isPinned: boolean("is_pinned").notNull().default(false),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const events = pgTable(
  "events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 220 }).notNull(),
    slug: varchar("slug", { length: 240 }).notNull(),
    excerpt: text("excerpt").notNull(),
    description: text("description").notNull(),
    coverImage: text("cover_image").notNull(),
    venue: varchar("venue", { length: 180 }).notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    capacity: integer("capacity"),
    ticketLabel: varchar("ticket_label", { length: 120 }),
    isPublished: boolean("is_published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    slugIdx: uniqueIndex("events_restaurant_slug_idx").on(
      table.restaurantId,
      table.slug,
    ),
  }),
);

export const dailyReports = pgTable(
  "daily_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    reportDate: date("report_date", { mode: "string" }).notNull(),
    revenue: numeric("revenue", { precision: 10, scale: 2, mode: "number" })
      .notNull()
      .default(0),
    ordersCount: integer("orders_count").notNull().default(0),
    coversCount: integer("covers_count").notNull().default(0),
    laborCost: numeric("labor_cost", { precision: 10, scale: 2, mode: "number" })
      .notNull()
      .default(0),
    wasteCost: numeric("waste_cost", { precision: 10, scale: 2, mode: "number" })
      .notNull()
      .default(0),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    reportDateIdx: uniqueIndex("daily_reports_restaurant_report_date_idx").on(
      table.restaurantId,
      table.reportDate,
    ),
  }),
);
