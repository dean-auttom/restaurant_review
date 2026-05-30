/**
 * Database seed script — populates the restaurants table with diverse sample data.
 * Run via: npx tsx server/seed.ts
 */
import { drizzle } from "drizzle-orm/mysql2";
import { restaurants } from "../drizzle/schema";
import dotenv from "dotenv";
dotenv.config();

const SEED_DATA = [
  {
    name: "The Golden Dragon",
    description: "An authentic Chinese dining experience with dim sum, Peking duck, and a vast selection of regional specialities from Sichuan, Cantonese, and Shanghainese cuisines.",
    address: "14 Dragon Street, London, EC1A 1BB",
    cuisineType: "Asian" as const,
    occasions: ["Family Meal", "Business Lunches"],
    diningOptions: ["Lunch", "Dinner"],
    avgExpensePerHead: 28,
    allergyInfo: "Contains: Gluten, Soy, Shellfish, Sesame. Please inform staff of allergies before ordering.",
    imageUrl: null,
  },
  {
    name: "Spice Island",
    description: "A vibrant Caribbean restaurant celebrating the rich flavours of the islands — jerk chicken, curry goat, ackee and saltfish, and tropical cocktails.",
    address: "7 Harbour View, Bristol, BS1 4RB",
    cuisineType: "Caribbean" as const,
    occasions: ["Family Meal", "Kids Meals"],
    diningOptions: ["Lunch", "Dinner", "Take Out"],
    avgExpensePerHead: 22,
    allergyInfo: "Contains: Gluten, Dairy, Tree Nuts. Vegan options available on request.",
    imageUrl: null,
  },
  {
    name: "Sakura Garden",
    description: "A serene Japanese restaurant offering omakase tasting menus, fresh sushi, ramen, and traditional teppanyaki — a refined dining experience inspired by Kyoto.",
    address: "88 Blossom Lane, Manchester, M1 2AB",
    cuisineType: "Oriental" as const,
    occasions: ["Business Lunches", "View"],
    diningOptions: ["Lunch", "Dinner", "Supper"],
    avgExpensePerHead: 55,
    allergyInfo: "Contains: Fish, Shellfish, Soy, Gluten (wheat). Gluten-free soy sauce available.",
    imageUrl: null,
  },
  {
    name: "Trattoria Bella Roma",
    description: "A family-run Italian trattoria serving handmade pasta, wood-fired Neapolitan pizza, and classic antipasti — straight from the heart of Rome to your table.",
    address: "3 Via Roma, Edinburgh, EH1 1YZ",
    cuisineType: "Italian" as const,
    occasions: ["Family Meal", "Kids Meals", "Business Lunches"],
    diningOptions: ["Lunch", "Dinner"],
    avgExpensePerHead: 32,
    allergyInfo: "Contains: Gluten, Dairy, Eggs. Gluten-free pasta available. Nut-free kitchen.",
    imageUrl: null,
  },
  {
    name: "The Smoke House",
    description: "A bold American BBQ joint serving slow-smoked brisket, pulled pork, loaded fries, and craft beers — the ultimate comfort food experience.",
    address: "55 Grill Road, Birmingham, B1 1AA",
    cuisineType: "American" as const,
    occasions: ["Family Meal", "Kids Meals"],
    diningOptions: ["Lunch", "Dinner", "Take Out"],
    avgExpensePerHead: 18,
    allergyInfo: "Contains: Gluten, Dairy, Sulphites. All meats are halal-certified.",
    imageUrl: null,
  },
  {
    name: "The Ploughman's Table",
    description: "A quintessentially British gastropub serving traditional Sunday roasts, hearty pies, and seasonal farm-to-table dishes in a warm, rustic setting.",
    address: "1 Village Green, Oxford, OX1 1NP",
    cuisineType: "Traditional" as const,
    occasions: ["Family Meal", "Business Lunches", "View"],
    diningOptions: ["Breakfast", "Lunch", "Dinner"],
    avgExpensePerHead: 25,
    allergyInfo: "Contains: Gluten, Dairy, Eggs, Celery. Vegetarian and vegan options available.",
    imageUrl: null,
  },
  {
    name: "Bamboo Terrace",
    description: "A modern pan-Asian fusion restaurant blending Thai, Vietnamese, and Korean influences — vibrant street food dishes elevated with fine dining presentation.",
    address: "22 Lotus Avenue, Leeds, LS1 3AB",
    cuisineType: "Asian" as const,
    occasions: ["Family Meal", "View"],
    diningOptions: ["Lunch", "Dinner", "Take Out"],
    avgExpensePerHead: 35,
    allergyInfo: "Contains: Gluten, Peanuts, Soy, Fish Sauce, Shellfish. Nut-free dishes available on request.",
    imageUrl: null,
  },
  {
    name: "Ristorante Venezia",
    description: "An upscale Italian restaurant specialising in Northern Italian cuisine — risotto, ossobuco, and an award-winning wine list in an elegant canal-side setting.",
    address: "9 Canal Street, Cambridge, CB1 2AB",
    cuisineType: "Italian" as const,
    occasions: ["Business Lunches", "View"],
    diningOptions: ["Lunch", "Dinner", "Supper"],
    avgExpensePerHead: 65,
    allergyInfo: "Contains: Gluten, Dairy, Eggs, Shellfish. Sommelier on site. Dietary requirements catered for with advance notice.",
    imageUrl: null,
  },
  {
    name: "Roti & Rum",
    description: "A lively Caribbean street-food café serving rotis, jerk wraps, plantain bowls, and freshly squeezed juices — perfect for a quick, flavour-packed lunch.",
    address: "41 Market Street, Nottingham, NG1 1AB",
    cuisineType: "Caribbean" as const,
    occasions: ["Kids Meals", "Family Meal"],
    diningOptions: ["Breakfast", "Lunch", "Take Out"],
    avgExpensePerHead: 12,
    allergyInfo: "Contains: Gluten, Dairy. Vegan and vegetarian options available. No nuts on premises.",
    imageUrl: null,
  },
  {
    name: "The Meridian Club",
    description: "An exclusive rooftop restaurant offering panoramic city views, a refined British menu, and an extensive champagne list — ideal for corporate entertaining.",
    address: "100 Skyline Tower, London, EC2A 4RQ",
    cuisineType: "Traditional" as const,
    occasions: ["Business Lunches", "View"],
    diningOptions: ["Lunch", "Dinner", "Supper"],
    avgExpensePerHead: 95,
    allergyInfo: "Full allergen menu available. All 14 major allergens catered for. Private dining rooms available.",
    imageUrl: null,
  },
  {
    name: "Seoul Kitchen",
    description: "An authentic Korean BBQ restaurant with tabletop grills, banchan, bibimbap, and an extensive soju and makgeolli selection.",
    address: "18 Kimchi Lane, Glasgow, G1 1AB",
    cuisineType: "Oriental" as const,
    occasions: ["Family Meal", "Kids Meals"],
    diningOptions: ["Dinner", "Supper"],
    avgExpensePerHead: 38,
    allergyInfo: "Contains: Gluten, Soy, Sesame, Shellfish. Vegetarian BBQ options available.",
    imageUrl: null,
  },
  {
    name: "Diner 66",
    description: "A retro American diner serving all-day breakfast, towering burgers, milkshakes, and classic American comfort food in a 1950s-inspired setting.",
    address: "66 Route Road, Liverpool, L1 1AB",
    cuisineType: "American" as const,
    occasions: ["Family Meal", "Kids Meals"],
    diningOptions: ["Breakfast", "Lunch", "Dinner", "Take Out"],
    avgExpensePerHead: 16,
    allergyInfo: "Contains: Gluten, Dairy, Eggs. Allergen menu available. Gluten-free buns available.",
    imageUrl: null,
  },
];

async function seed() {
  if (!process.env.DATABASE_URL) {
    console.error("[Seed] DATABASE_URL not set. Aborting.");
    process.exit(1);
  }

  const db = drizzle(process.env.DATABASE_URL);

  console.log("[Seed] Inserting restaurant data...");
  for (const r of SEED_DATA) {
    try {
      await db.insert(restaurants).values(r).onDuplicateKeyUpdate({ set: { name: r.name } });
      console.log(`  ✓ ${r.name}`);
    } catch (err) {
      console.error(`  ✗ Failed to insert ${r.name}:`, err);
    }
  }
  console.log("[Seed] Done.");
  process.exit(0);
}

seed();
