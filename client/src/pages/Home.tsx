import { useState } from "react";
import { trpc } from "@/lib/trpc";
import FilterSidebar, { type Filters } from "@/components/FilterSidebar";
import RestaurantCard from "@/components/RestaurantCard";

export default function Home() {
  const [filters, setFilters] = useState<Filters>({
    cuisineType: "",
    occasion: "",
    diningOption: "",
  });

  const { data: restaurants, isLoading, error } = trpc.restaurants.list.useQuery({
    cuisineType: filters.cuisineType || undefined,
    occasion: filters.occasion || undefined,
    diningOption: filters.diningOption || undefined,
  });

  const activeCount = [filters.cuisineType, filters.occasion, filters.diningOption].filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* Page header */}
      <div className="mb-10">
        <div className="flex items-end gap-6 mb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 bg-primary" />
              <span className="label-caps text-muted-foreground">Discover</span>
            </div>
            <h1 className="text-display text-5xl md:text-7xl font-black uppercase leading-none tracking-tight">
              Local<br />Restaurants
            </h1>
          </div>
        </div>
        <div className="divider-line mt-6" />
        <p className="text-sm text-muted-foreground mt-4 max-w-xl">
          Browse, filter, and rate local restaurants across cuisine types, occasions, and dining options.
          Every review contributes to an honest, community-driven rating.
        </p>
      </div>

      {/* Layout: sidebar + grid */}
      <div className="flex gap-0 flex-col md:flex-row">
        {/* Filter sidebar */}
        <div className="md:w-52 flex-shrink-0 md:border-r border-border md:pr-6 mb-8 md:mb-0">
          <FilterSidebar filters={filters} onChange={setFilters} />
        </div>

        {/* Restaurant grid */}
        <div className="flex-1 md:pl-8">
          {/* Results count */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              {isLoading ? (
                <span className="label-caps text-muted-foreground">Loading…</span>
              ) : (
                <>
                  <span className="font-black text-2xl">{restaurants?.length ?? 0}</span>
                  <span className="label-caps text-muted-foreground">
                    restaurant{restaurants?.length !== 1 ? "s" : ""}
                    {activeCount > 0 ? " found" : " total"}
                  </span>
                </>
              )}
            </div>
            {activeCount > 0 && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary" />
                <span className="label-caps text-primary">{activeCount} filter{activeCount !== 1 ? "s" : ""} active</span>
              </div>
            )}
          </div>

          {/* Error state */}
          {error && (
            <div className="border border-primary p-4 mb-6">
              <p className="text-sm text-primary font-semibold">Failed to load restaurants.</p>
              <p className="text-xs text-muted-foreground mt-1">{error.message}</p>
            </div>
          )}

          {/* Loading skeleton */}
          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-background p-5 animate-pulse">
                  <div className="h-4 bg-muted mb-3 w-3/4" />
                  <div className="h-3 bg-muted mb-2 w-1/2" />
                  <div className="h-3 bg-muted mb-2 w-full" />
                  <div className="h-3 bg-muted w-2/3" />
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !error && restaurants?.length === 0 && (
            <div className="border border-border p-12 text-center">
              <div className="w-8 h-8 bg-muted mx-auto mb-4" />
              <p className="font-bold text-base mb-1">No restaurants found</p>
              <p className="text-sm text-muted-foreground">
                Try adjusting your filters to see more results.
              </p>
            </div>
          )}

          {/* Restaurant grid — gap-px with bg-border creates the Swiss grid divider lines */}
          {!isLoading && !error && restaurants && restaurants.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border fade-in">
              {restaurants.map((r) => (
                <div key={r.id} className="bg-background">
                  <RestaurantCard restaurant={r} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
