import { eq, desc, and, gte, lte, like, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users,
  listings,
  bids,
  chatMessages,
  collectionPoints,
  resourceTracking,
  userStats,
  type Listing,
  type Bid,
  type ChatMessage,
  type CollectionPoint,
  type ResourceTracking,
  type UserStats
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// MARKETPLACE QUERIES

export async function createListing(listing: typeof listings.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(listings).values(listing);
  return result;
}

export async function getListings(filters?: {
  type?: string;
  category?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  let conditions = [eq(listings.status, "active")];

  if (filters?.type) {
    conditions.push(eq(listings.type, filters.type as any));
  }

  if (filters?.category) {
    conditions.push(eq(listings.category, filters.category as any));
  }

  if (filters?.search) {
    conditions.push(like(listings.title, `%${filters.search}%`));
  }

  const query = db
    .select()
    .from(listings)
    .where(and(...conditions))
    .orderBy(desc(listings.createdAt))
    .limit(filters?.limit || 50)
    .offset(filters?.offset || 0);

  return query;
}

export async function getListingById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(listings).where(eq(listings.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateListing(id: number, data: Partial<typeof listings.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(listings).set(data).where(eq(listings.id, id));
}

export async function deleteListing(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.delete(listings).where(eq(listings.id, id));
}

// BID QUERIES

export async function createBid(bid: typeof bids.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(bids).values(bid);
}

export async function getBidsForListing(listingId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(bids).where(eq(bids.listingId, listingId)).orderBy(desc(bids.amount));
}

export async function getHighestBid(listingId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(bids)
    .where(eq(bids.listingId, listingId))
    .orderBy(desc(bids.amount))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// CHAT QUERIES

export async function createChatMessage(message: typeof chatMessages.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(chatMessages).values(message);
}

export async function getChatMessages(userId: number, otherUserId: number, limit = 50) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select()
    .from(chatMessages)
    .where(
      sql`(${chatMessages.senderId} = ${userId} AND ${chatMessages.receiverId} = ${otherUserId}) OR (${chatMessages.senderId} = ${otherUserId} AND ${chatMessages.receiverId} = ${userId})`
    )
    .orderBy(desc(chatMessages.createdAt))
    .limit(limit);
}

export async function markMessagesAsRead(userId: number, otherUserId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .update(chatMessages)
    .set({ isRead: true })
    .where(and(eq(chatMessages.receiverId, userId), eq(chatMessages.senderId, otherUserId)));
}

export async function getConversations(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Get unique conversations for this user
  return db
    .selectDistinct({
      otherUserId: sql<number>`CASE WHEN ${chatMessages.senderId} = ${userId} THEN ${chatMessages.receiverId} ELSE ${chatMessages.senderId} END`,
    })
    .from(chatMessages)
    .where(
      sql`${chatMessages.senderId} = ${userId} OR ${chatMessages.receiverId} = ${userId}`
    );
}

// COLLECTION POINTS QUERIES

export async function getCollectionPoints() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(collectionPoints);
}

export async function getCollectionPointById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(collectionPoints).where(eq(collectionPoints.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createCollectionPoint(point: typeof collectionPoints.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(collectionPoints).values(point);
}

// RESOURCE TRACKING QUERIES

export async function createResourceTracking(tracking: typeof resourceTracking.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(resourceTracking).values(tracking);
}

export async function getUserResourceTracking(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(resourceTracking).where(eq(resourceTracking.userId, userId));
}

export async function getUserStats(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(userStats).where(eq(userStats.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserStats(userId: number, stats: Partial<typeof userStats.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.update(userStats).set(stats).where(eq(userStats.userId, userId));
}

export async function createUserStats(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.insert(userStats).values({
    userId,
    totalItemsDonated: 0,
    totalItemsSold: 0,
    totalWasteTracked: 0,
    totalCarbonSaved: 0,
    totalPoints: 0,
  } as any);
}

export async function getOrCreateUserStats(userId: number) {
  let stats = await getUserStats(userId);
  if (!stats) {
    await createUserStats(userId);
    stats = await getUserStats(userId);
  }
  return stats;
}
