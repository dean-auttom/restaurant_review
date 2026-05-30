import { eq, and, sql, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, restaurants, reviews, type Restaurant, type Review, type InsertReview } from "../drizzle/schema";
import { ENV } from "./_core/env";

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

// ─────────────────────────────────────────────────────────────────────────────
// OOP: Abstract Repository Interface (simulated via TypeScript abstract class)
// Demonstrates Interfaces and Inheritance as required by the assignment.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Abstract base repository — defines the contract all data-access objects must fulfil.
 * This is the "Interface" pattern in TypeScript/Node.js (analogous to Java interfaces).
 */
abstract class BaseRepository<T> {
  abstract findById(id: number): Promise<T | undefined>;
  abstract findAll(): Promise<T[]>;

  /** Shared utility: clamp a numeric value between min and max. */
  protected clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }

  /** Shared utility: round to 2 decimal places. */
  protected round2(value: number): number {
    return Math.round(value * 100) / 100;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// RestaurantRepository — inherits from BaseRepository (Inheritance)
// ─────────────────────────────────────────────────────────────────────────────

class RestaurantRepository extends BaseRepository<Restaurant> {
  async findById(id: number): Promise<Restaurant | undefined> {
    const db = await getDb();
    if (!db) throw new DatabaseConnectionError("Database unavailable");
    const result = await db.select().from(restaurants).where(eq(restaurants.id, id)).limit(1);
    return result[0];
  }

  async findAll(): Promise<Restaurant[]> {
    const db = await getDb();
    if (!db) throw new DatabaseConnectionError("Database unavailable");
    return db.select().from(restaurants);
  }

  async findFiltered(filters: {
    cuisineType?: string;
    occasion?: string;
    diningOption?: string;
  }): Promise<Restaurant[]> {
    const db = await getDb();
    if (!db) throw new DatabaseConnectionError("Database unavailable");
    // Fetch all then filter JSON arrays in application layer for portability
    const all = await db.select().from(restaurants);
    return all.filter((r) => {
      if (filters.cuisineType && r.cuisineType !== filters.cuisineType) return false;
      if (filters.occasion && !r.occasions.includes(filters.occasion)) return false;
      if (filters.diningOption && !r.diningOptions.includes(filters.diningOption)) return false;
      return true;
    });
  }

  /**
   * Recalculate and persist aggregated rating averages for a restaurant.
   * Called asynchronously after a new review is submitted (Feature 6).
   */
  async recalculateAggregates(restaurantId: number): Promise<void> {
    const db = await getDb();
    if (!db) throw new DatabaseConnectionError("Database unavailable");

    const allReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.restaurantId, restaurantId));

    if (allReviews.length === 0) return;

    const count = allReviews.length;
    const avg = (field: keyof typeof allReviews[0]) =>
      this.round2(allReviews.reduce((s, r) => s + Number(r[field]), 0) / count);

    await db
      .update(restaurants)
      .set({
        avgFoodQuality: avg("foodQuality"),
        avgAmbiance: avg("ambiance"),
        avgServiceQuality: avg("serviceQuality"),
        avgCleanliness: avg("cleanliness"),
        avgSpeedOfService: avg("speedOfService"),
        avgValueForMoney: avg("valueForMoney"),
        avgOverallScore: avg("overallScore"),
        reviewCount: count,
      })
      .where(eq(restaurants.id, restaurantId));
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ReviewRepository — inherits from BaseRepository (Inheritance)
// ─────────────────────────────────────────────────────────────────────────────

class ReviewRepository extends BaseRepository<Review> {
  async findById(id: number): Promise<Review | undefined> {
    const db = await getDb();
    if (!db) throw new DatabaseConnectionError("Database unavailable");
    const result = await db.select().from(reviews).where(eq(reviews.id, id)).limit(1);
    return result[0];
  }

  async findAll(): Promise<Review[]> {
    const db = await getDb();
    if (!db) throw new DatabaseConnectionError("Database unavailable");
    return db.select().from(reviews);
  }

  async findByRestaurant(restaurantId: number): Promise<Review[]> {
    const db = await getDb();
    if (!db) throw new DatabaseConnectionError("Database unavailable");
    return db
      .select()
      .from(reviews)
      .where(eq(reviews.restaurantId, restaurantId))
      .then((rows) => rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
  }

  /** Check if a session has already reviewed this restaurant (Feature 7). */
  async hasSessionReviewed(restaurantId: number, sessionId: string): Promise<boolean> {
    const db = await getDb();
    if (!db) throw new DatabaseConnectionError("Database unavailable");
    const result = await db
      .select()
      .from(reviews)
      .where(and(eq(reviews.restaurantId, restaurantId), eq(reviews.sessionId, sessionId)))
      .limit(1);
    return result.length > 0;
  }

  async save(data: InsertReview): Promise<number> {
    const db = await getDb();
    if (!db) throw new DatabaseConnectionError("Database unavailable");
    const result = await db.insert(reviews).values(data);
    return Number((result as any)[0]?.insertId ?? 0);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Custom Error Classes — demonstrates Error/Exception Handling (OOP)
// ─────────────────────────────────────────────────────────────────────────────

export class DatabaseConnectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseConnectionError";
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class DuplicateReviewError extends Error {
  constructor() {
    super("You have already reviewed this restaurant in this session.");
    this.name = "DuplicateReviewError";
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Exported singleton instances
// ─────────────────────────────────────────────────────────────────────────────

export const restaurantRepo = new RestaurantRepository();
export const reviewRepo = new ReviewRepository();

// ─────────────────────────────────────────────────────────────────────────────
// User helpers (unchanged from template)
// ─────────────────────────────────────────────────────────────────────────────

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new ValidationError("User openId is required for upsert");

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = { openId: user.openId };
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
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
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
