import { pgTable, text, timestamp, numeric, integer, uuid } from "drizzle-orm/pg-core"
import { relations, sql } from "drizzle-orm"

// Table: users
export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password_hash: text("password_hash"),
  full_name: text("full_name"),
  avatar_url: text("avatar_url"),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
})

// Table: trips
export const trips = pgTable("trips", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  user_id: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  start_date: text("start_date").notNull(), // ISO YYYY-MM-DD string
  end_date: text("end_date").notNull(), // ISO YYYY-MM-DD string
  destination: text("destination").notNull(),
  cover_image_url: text("cover_image_url"),
  total_budget: numeric("total_budget", { precision: 14, scale: 2 }).default("0").notNull(),
  actual_cost: numeric("actual_cost", { precision: 14, scale: 2 }).default("0").notNull(),
  status: text("status", { enum: ["planning", "ongoing", "completed"] }).default("planning").notNull(),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
})

// Table: itinerary_items
export const itineraryItems = pgTable("itinerary_items", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  trip_id: uuid("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  day_number: integer("day_number").notNull(),
  time: text("time"), // e.g. "09:30"
  location_name: text("location_name").notNull(),
  address: text("address"),
  latitude: numeric("latitude", { precision: 10, scale: 8 }),
  longitude: numeric("longitude", { precision: 11, scale: 8 }),
  activity_type: text("activity_type", { 
    enum: ["sightseeing", "dining", "accommodation", "transport", "other"] 
  }).default("sightseeing").notNull(),
  notes: text("notes"),
  estimated_cost: numeric("estimated_cost", { precision: 14, scale: 2 }).default("0").notNull(),
  actual_cost: numeric("actual_cost", { precision: 14, scale: 2 }).default("0").notNull(),
  duration_minutes: integer("duration_minutes"),
  order_index: integer("order_index").notNull(),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
})

// Table: expenses
export const expenses = pgTable("expenses", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  trip_id: uuid("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  itinerary_item_id: uuid("itinerary_item_id").references(() => itineraryItems.id, { onDelete: "set null" }),
  category: text("category", { 
    enum: ["food", "transport", "accommodation", "activities", "shopping", "other"] 
  }).notNull(),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  currency: text("currency").default("VND").notNull(),
  description: text("description"),
  date: text("date").notNull(), // ISO YYYY-MM-DD
  paid_by: text("paid_by"),
  receipt_image_url: text("receipt_image_url"),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
})

// Table: media
export const media = pgTable("media", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  trip_id: uuid("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  itinerary_item_id: uuid("itinerary_item_id").references(() => itineraryItems.id, { onDelete: "set null" }),
  cloudinary_public_id: text("cloudinary_public_id").notNull(),
  url: text("url").notNull(),
  thumbnail_url: text("thumbnail_url"),
  type: text("type", { enum: ["image", "video"] }).default("image").notNull(),
  caption: text("caption"),
  taken_at: timestamp("taken_at", { withTimezone: true }),
  location: text("location"),
  uploaded_at: timestamp("uploaded_at", { withTimezone: true }).defaultNow().notNull(),
})

// Table: trip_shared_with
export const tripSharedWith = pgTable("trip_shared_with", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  trip_id: uuid("trip_id").notNull().references(() => trips.id, { onDelete: "cascade" }),
  user_id: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: text("role", { enum: ["owner", "editor", "viewer"] }).default("viewer").notNull(),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
})

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  trips: many(trips),
  sharedTrips: many(tripSharedWith),
}))

export const tripsRelations = relations(trips, ({ one, many }) => ({
  user: one(users, {
    fields: [trips.user_id],
    references: [users.id],
  }),
  itineraryItems: many(itineraryItems),
  expenses: many(expenses),
  media: many(media),
  sharedWith: many(tripSharedWith),
}))

export const itineraryItemsRelations = relations(itineraryItems, ({ one, many }) => ({
  trip: one(trips, {
    fields: [itineraryItems.trip_id],
    references: [trips.id],
  }),
  expenses: many(expenses),
  media: many(media),
}))

export const expensesRelations = relations(expenses, ({ one }) => ({
  trip: one(trips, {
    fields: [expenses.trip_id],
    references: [trips.id],
  }),
  itineraryItem: one(itineraryItems, {
    fields: [expenses.itinerary_item_id],
    references: [itineraryItems.id],
  }),
}))

export const mediaRelations = relations(media, ({ one }) => ({
  trip: one(trips, {
    fields: [media.trip_id],
    references: [trips.id],
  }),
  itineraryItem: one(itineraryItems, {
    fields: [media.itinerary_item_id],
    references: [itineraryItems.id],
  }),
}))

export const tripSharedWithRelations = relations(tripSharedWith, ({ one }) => ({
  trip: one(trips, {
    fields: [tripSharedWith.trip_id],
    references: [trips.id],
  }),
  user: one(users, {
    fields: [tripSharedWith.user_id],
    references: [users.id],
  }),
}))

export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Trip = typeof trips.$inferSelect
export type NewTrip = typeof trips.$inferInsert
export type ItineraryItem = typeof itineraryItems.$inferSelect
export type NewItineraryItem = typeof itineraryItems.$inferInsert
export type Expense = typeof expenses.$inferSelect
export type NewExpense = typeof expenses.$inferInsert
export type Media = typeof media.$inferSelect
export type NewMedia = typeof media.$inferInsert
