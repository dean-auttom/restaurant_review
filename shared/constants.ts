/** Exact filter categories as specified in the assignment requirements */

export const CUISINE_TYPES = [
  "Asian",
  "Caribbean",
  "Oriental",
  "Italian",
  "American",
  "Traditional",
] as const;

export const OCCASIONS = [
  "Family Meal",
  "Kids Meals",
  "Business Lunches",
  "View",
] as const;

export const DINING_OPTIONS = [
  "Breakfast",
  "Lunch",
  "Dinner",
  "Supper",
  "Take Out",
] as const;

export const OVERALL_RATINGS = [
  "Excellent",
  "Very Good",
  "Average",
  "Poor",
  "Terrible",
] as const;

export type CuisineType = (typeof CUISINE_TYPES)[number];
export type Occasion = (typeof OCCASIONS)[number];
export type DiningOption = (typeof DINING_OPTIONS)[number];
export type OverallRating = (typeof OVERALL_RATINGS)[number];

export const RATING_LABELS: Record<string, { label: string; color: string }> = {
  Excellent:  { label: "Excellent",  color: "oklch(0.45 0.22 27)" },
  "Very Good": { label: "Very Good", color: "oklch(0.55 0.18 145)" },
  Average:    { label: "Average",    color: "oklch(0.65 0.15 80)" },
  Poor:       { label: "Poor",       color: "oklch(0.55 0.15 50)" },
  Terrible:   { label: "Terrible",   color: "oklch(0.4 0.2 30)" },
};

export const METRIC_LABELS = [
  { key: "foodQuality",    label: "Food Quality" },
  { key: "ambiance",       label: "Ambiance" },
  { key: "serviceQuality", label: "Service Quality" },
  { key: "cleanliness",    label: "Cleanliness" },
  { key: "speedOfService", label: "Speed of Service" },
  { key: "valueForMoney",  label: "Value for Money" },
] as const;
