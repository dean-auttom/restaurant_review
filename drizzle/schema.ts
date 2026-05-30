import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  float,
  boolean,
  json,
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
 * Restaurants table — stores all restaurant profile data.
 * Demonstrates OOP data modelling: each restaurant is a rich entity
 * with typed enums for cuisine, occasion, and dining options.
 */
export const restaurants = mysqlTable("restaurants", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  address: varchar("address", { length: 500 }),
  // Cuisine type — maps to FR1
  cuisineType: mysqlEnum("cuisineType", [
    "Asian",
    "Caribbean",
    "Oriental",
    "Italian",
    "American",
    "Traditional",
    "Other",
  ]).notNull(),
  // Occasion suitability — stored as JSON array for multi-select, maps to FR2
  occasions: json("occasions").$type<string[]>().notNull(),
  // Dining options — stored as JSON array for multi-select, maps to FR3
  diningOptions: json("diningOptions").$type<string[]>().notNull(),
  // Average expense per head in GBP, maps to FR5
  avgExpensePerHead: float("avgExpensePerHead").notNull(),
  // Allergy information, maps to FR4
  allergyInfo: text("allergyInfo"),
  // Aggregated rating fields — updated asynchronously after each review (FR10)
  avgFoodQuality: float("avgFoodQuality").default(0).notNull(),
  avgAmbiance: float("avgAmbiance").default(0).notNull(),
  avgServiceQuality: float("avgServiceQuality").default(0).notNull(),
  avgCleanliness: float("avgCleanliness").default(0).notNull(),
  avgSpeedOfService: float("avgSpeedOfService").default(0).notNull(),
  avgValueForMoney: float("avgValueForMoney").default(0).notNull(),
  avgOverallScore: float("avgOverallScore").default(0).notNull(),
  reviewCount: int("reviewCount").default(0).notNull(),
  imageUrl: varchar("imageUrl", { length: 1024 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Restaurant = typeof restaurants.$inferSelect;
export type InsertRestaurant = typeof restaurants.$inferInsert;

/**
 * Reviews table — stores individual user reviews.
 * Demonstrates OOP: each review is a value object with typed metrics.
 * Maps to FR6, FR7, FR8, FR9.
 */
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  restaurantId: int("restaurantId").notNull(),
  // Session identifier for duplicate-review prevention (NFR3 / FR session tracking)
  sessionId: varchar("sessionId", { length: 128 }).notNull(),
  // Reviewer display name (optional — anonymous if not provided)
  reviewerName: varchar("reviewerName", { length: 128 }),
  // Individual metric ratings 1–5 (FR6)
  foodQuality: int("foodQuality").notNull(),
  ambiance: int("ambiance").notNull(),
  serviceQuality: int("serviceQuality").notNull(),
  cleanliness: int("cleanliness").notNull(),
  speedOfService: int("speedOfService").notNull(),
  valueForMoney: int("valueForMoney").notNull(),
  // Overall rating label (FR7)
  overallRating: mysqlEnum("overallRating", [
    "Excellent",
    "Very Good",
    "Average",
    "Poor",
    "Terrible",
  ]).notNull(),
  // Numeric equivalent of overallRating for aggregation
  overallScore: int("overallScore").notNull(),
  // Free-text review max 100 words (FR8, FR9)
  reviewText: text("reviewText"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;
