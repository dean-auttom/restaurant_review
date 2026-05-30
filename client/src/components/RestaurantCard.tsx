import { Link } from "wouter";
import type { Restaurant } from "../../../drizzle/schema";

interface RestaurantCardProps {
  restaurant: Restaurant;
}

const CUISINE_COLORS: Record<string, string> = {
  Asian: "bg-amber-50 text-amber-800",
  Caribbean: "bg-green-50 text-green-800",
  Oriental: "bg-purple-50 text-purple-800",
  Italian: "bg-red-50 text-red-800",
  American: "bg-blue-50 text-blue-800",
  Traditional: "bg-stone-100 text-stone-700",
  Other: "bg-gray-100 text-gray-700",
};

function StarBar({ value, max = 5 }: { value: number; max?: number }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="metric-bar w-full">
      <div className="metric-bar-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const hasRatings = restaurant.reviewCount > 0;
  const overallPct = hasRatings ? Math.round((restaurant.avgOverallScore / 5) * 100) : 0;

  return (
    <Link href={`/restaurant/${restaurant.id}`}>
      <article className="border border-border bg-card cursor-pointer group transition-shadow duration-200 hover:shadow-md flex flex-col h-full">
        {/* Cuisine accent bar */}
        <div className="h-1 bg-primary w-full" />

        <div className="p-5 flex flex-col flex-1">
          {/* Header row */}
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-base leading-tight group-hover:text-primary transition-colors duration-150 truncate">
                {restaurant.name}
              </h3>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className={`label-caps px-2 py-0.5 ${CUISINE_COLORS[restaurant.cuisineType] ?? "bg-gray-100 text-gray-700"}`}>
                  {restaurant.cuisineType}
                </span>
                <span className="label-caps text-muted-foreground">
                  £{restaurant.avgExpensePerHead}/head
                </span>
              </div>
            </div>
            {/* Overall score badge */}
            <div className="flex-shrink-0 w-10 h-10 bg-primary flex items-center justify-center">
              <span className="text-white font-black text-sm">
                {hasRatings ? restaurant.avgOverallScore.toFixed(1) : "—"}
              </span>
            </div>
          </div>

          {/* Description */}
          {restaurant.description && (
            <p className="text-xs text-muted-foreground leading-relaxed mb-4 line-clamp-2">
              {restaurant.description}
            </p>
          )}

          {/* Divider */}
          <div className="divider-line-light mb-4" />

          {/* Occasions */}
          <div className="mb-3">
            <p className="label-caps text-muted-foreground mb-1.5">Occasions</p>
            <div className="flex flex-wrap gap-1">
              {(restaurant.occasions as string[]).map((o) => (
                <span key={o} className="label-caps bg-muted px-2 py-0.5 text-muted-foreground">
                  {o}
                </span>
              ))}
            </div>
          </div>

          {/* Dining options */}
          <div className="mb-4">
            <p className="label-caps text-muted-foreground mb-1.5">Dining</p>
            <div className="flex flex-wrap gap-1">
              {(restaurant.diningOptions as string[]).map((d) => (
                <span key={d} className="label-caps bg-secondary px-2 py-0.5 border border-border text-muted-foreground">
                  {d}
                </span>
              ))}
            </div>
          </div>

          {/* Rating bar */}
          <div className="mt-auto">
            <div className="flex items-center justify-between mb-1">
              <span className="label-caps text-muted-foreground">
                {hasRatings ? `${restaurant.reviewCount} review${restaurant.reviewCount !== 1 ? "s" : ""}` : "No reviews yet"}
              </span>
              {hasRatings && (
                <span className="label-caps text-primary font-bold">{overallPct}%</span>
              )}
            </div>
            <StarBar value={hasRatings ? restaurant.avgOverallScore : 0} />
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-border px-5 py-3 flex items-center justify-between bg-secondary/40">
          <span className="text-xs text-muted-foreground truncate">{restaurant.address}</span>
          <span className="label-caps text-primary ml-2 flex-shrink-0">View →</span>
        </div>
      </article>
    </Link>
  );
}
