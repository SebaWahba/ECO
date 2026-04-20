import { 
  int, 
  mysqlEnum, 
  mysqlTable, 
  text, 
  timestamp, 
  varchar,
  decimal,
  boolean,
  float
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Listings table for marketplace items (Donate, Auction, Sell)
 */
export const listings = mysqlTable("listings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  category: mysqlEnum("category", [
    "electronics",
    "furniture",
    "clothing",
    "books",
    "toys",
    "sports",
    "kitchen",
    "garden",
    "other"
  ]).notNull(),
  type: mysqlEnum("type", ["donate", "auction", "sell"]).notNull(),
  status: mysqlEnum("status", ["active", "sold", "expired"]).default("active").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }),
  startingBid: decimal("startingBid", { precision: 10, scale: 2 }),
  currentBid: decimal("currentBid", { precision: 10, scale: 2 }),
  images: text("images"), // JSON array of image URLs
  location: varchar("location", { length: 255 }),
  latitude: float("latitude"),
  longitude: float("longitude"),
  auctionEndTime: timestamp("auctionEndTime"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Listing = typeof listings.$inferSelect;
export type InsertListing = typeof listings.$inferInsert;

/**
 * Bids table for auction listings
 */
export const bids = mysqlTable("bids", {
  id: int("id").autoincrement().primaryKey(),
  listingId: int("listingId").notNull(),
  userId: int("userId").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Bid = typeof bids.$inferSelect;
export type InsertBid = typeof bids.$inferInsert;

/**
 * Chat messages table for community communication
 */
export const chatMessages = mysqlTable("chatMessages", {
  id: int("id").autoincrement().primaryKey(),
  senderId: int("senderId").notNull(),
  receiverId: int("receiverId").notNull(),
  content: text("content").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;

/**
 * Collection points table for waste management locations
 */
export const collectionPoints = mysqlTable("collectionPoints", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  latitude: float("latitude").notNull(),
  longitude: float("longitude").notNull(),
  address: varchar("address", { length: 255 }).notNull(),
  wasteTypes: text("wasteTypes"), // JSON array of accepted waste types
  operatingHours: text("operatingHours"), // JSON object with hours
  contactPhone: varchar("contactPhone", { length: 20 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CollectionPoint = typeof collectionPoints.$inferSelect;
export type InsertCollectionPoint = typeof collectionPoints.$inferInsert;

/**
 * Resource tracking table for user waste management statistics
 */
export const resourceTracking = mysqlTable("resourceTracking", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  wasteType: varchar("wasteType", { length: 100 }).notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  unit: varchar("unit", { length: 50 }).notNull(), // kg, lbs, items, etc.
  carbonSaved: decimal("carbonSaved", { precision: 10, scale: 2 }), // kg CO2 equivalent
  points: int("points").default(0).notNull(), // Gamification points
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ResourceTracking = typeof resourceTracking.$inferSelect;
export type InsertResourceTracking = typeof resourceTracking.$inferInsert;

/**
 * User stats table for dashboard overview
 */
export const userStats = mysqlTable("userStats", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  totalItemsDonated: int("totalItemsDonated").notNull(),
  totalItemsSold: int("totalItemsSold").notNull(),
  totalWasteTracked: decimal("totalWasteTracked", { precision: 10, scale: 2 }).notNull(),
  totalCarbonSaved: decimal("totalCarbonSaved", { precision: 10, scale: 2 }).notNull(),
  totalPoints: int("totalPoints").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserStats = typeof userStats.$inferSelect;
export type InsertUserStats = typeof userStats.$inferInsert;
