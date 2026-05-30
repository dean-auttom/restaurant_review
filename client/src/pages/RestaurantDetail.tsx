import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import ReviewForm from "@/components/ReviewForm";
import { METRIC_LABELS } from "../../../shared/constants";

const OVERALL_LABEL_MAP: Record<number, string> = {
  5: "Excellent",
  4: "Very Good",
  3: "Average",
  2: "Poor",
  1: "Terrible",
};

function MetricRow({ label, value }: { label: string; value: number }) {
  const pct = Math.round((value / 5) * 100);
  return (
    <div className="flex items-center gap-4">
      <span className="text-sm text-muted-foreground w-36 flex-shrink-0">{label}</span>
      <div className="flex-1 metric-bar">
        <div className="metric-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="font-black text-sm w-8 text-right">{value > 0 ? value.toFixed(1) : "—"}</span>
    </div>
  );
}

function ReviewCard({ review }: { review: any }) {
  const date = new Date(review.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="border-b border-border py-5 last:border-0 fade-in">
      <div className="flex items-start justify-between mb-2">
        <div>
          <span className="font-semibold text-sm">{review.reviewerName || "Anonymous"}</span>
          <span className="text-muted-foreground text-xs ml-3">{date}</span>
        </div>
        <span className="label-caps bg-primary text-white px-2 py-0.5">
          {review.overallRating}
        </span>
      </div>
      {review.reviewText && (
        <p className="text-sm text-muted-foreground leading-relaxed mt-2">{review.reviewText}</p>
      )}
      <div className="grid grid-cols-3 gap-x-4 gap-y-1 mt-3">
        {METRIC_LABELS.map(({ key, label }) => (
          <div key={key} className="flex items-center gap-1">
            <span className="label-caps text-muted-foreground/70">{label.split(" ")[0]}</span>
            <span className="label-caps font-bold">{review[key]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RestaurantDetail() {
  const params = useParams<{ id: string }>();
  const restaurantId = parseInt(params.id ?? "0", 10);

  const { data: restaurant, isLoading, error, refetch } = trpc.restaurants.getById.useQuery(
    { id: restaurantId },
    { enabled: restaurantId > 0 }
  );

  const { data: reviews, refetch: refetchReviews } = trpc.reviews.getByRestaurant.useQuery(
    { restaurantId },
    { enabled: restaurantId > 0 }
  );

  const { data: sessionCheck, refetch: refetchSession } = trpc.reviews.hasReviewed.useQuery(
    { restaurantId },
    { enabled: restaurantId > 0 }
  );

  const handleReviewSuccess = () => {
    refetch();
    refetchReviews();
    refetchSession();
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-10 animate-pulse">
        <div className="h-8 bg-muted w-1/3 mb-4" />
        <div className="h-4 bg-muted w-1/2 mb-2" />
        <div className="h-4 bg-muted w-2/3" />
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="border border-primary p-6">
          <p className="font-bold text-primary">Restaurant not found.</p>
          <Link href="/">
            <span className="label-caps text-primary underline cursor-pointer mt-2 block">← Back to listings</span>
          </Link>
        </div>
      </div>
    );
  }

  const hasRatings = restaurant.reviewCount > 0;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-8">
        <Link href="/">
          <span className="label-caps text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
            Restaurants
          </span>
        </Link>
        <span className="label-caps text-muted-foreground">/</span>
        <span className="label-caps text-foreground font-bold">{restaurant.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-px bg-border">
        {/* ── Left column: Restaurant info ── */}
        <div className="lg:col-span-2 bg-background">
          {/* Header */}
          <div className="border-b border-border p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-primary flex-shrink-0 flex items-center justify-center">
                <span className="text-white font-black text-lg">
                  {hasRatings ? restaurant.avgOverallScore.toFixed(1) : "—"}
                </span>
              </div>
              <div className="flex-1">
                <h1 className="font-black text-2xl leading-tight mb-1">{restaurant.name}</h1>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="label-caps bg-primary text-white px-2 py-0.5">
                    {restaurant.cuisineType}
                  </span>
                  <span className="label-caps text-muted-foreground">
                    £{restaurant.avgExpensePerHead} avg/head
                  </span>
                  <span className="label-caps text-muted-foreground">
                    {restaurant.reviewCount} review{restaurant.reviewCount !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          {restaurant.description && (
            <div className="border-b border-border p-6">
              <p className="label-caps text-muted-foreground mb-2">About</p>
              <p className="text-sm leading-relaxed">{restaurant.description}</p>
            </div>
          )}

          {/* Details grid */}
          <div className="border-b border-border p-6 grid grid-cols-1 sm:grid-cols-3 gap-px bg-border">
            <div className="bg-background pr-4">
              <p className="label-caps text-muted-foreground mb-2">Address</p>
              <p className="text-sm">{restaurant.address || "—"}</p>
            </div>
            <div className="bg-background px-4">
              <p className="label-caps text-muted-foreground mb-2">Occasions</p>
              <div className="flex flex-col gap-1">
                {(restaurant.occasions as string[]).map((o) => (
                  <span key={o} className="text-sm">{o}</span>
                ))}
              </div>
            </div>
            <div className="bg-background pl-4">
              <p className="label-caps text-muted-foreground mb-2">Dining Options</p>
              <div className="flex flex-col gap-1">
                {(restaurant.diningOptions as string[]).map((d) => (
                  <span key={d} className="text-sm">{d}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Allergy info */}
          {restaurant.allergyInfo && (
            <div className="border-b border-border p-6">
              <p className="label-caps text-muted-foreground mb-2">Allergy Information</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{restaurant.allergyInfo}</p>
            </div>
          )}

          {/* Aggregated ratings */}
          <div className="border-b border-border p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-3 h-3 bg-primary" />
              <p className="label-caps font-bold">Aggregated Ratings</p>
            </div>
            {!hasRatings ? (
              <p className="text-sm text-muted-foreground">No ratings yet — be the first to review!</p>
            ) : (
              <div className="space-y-4">
                {METRIC_LABELS.map(({ key, label }) => (
                  <MetricRow
                    key={key}
                    label={label}
                    value={restaurant[`avg${key.charAt(0).toUpperCase() + key.slice(1)}` as keyof typeof restaurant] as number}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Reviews list */}
          <div className="p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-3 h-3 bg-primary" />
              <p className="label-caps font-bold">
                Reviews ({reviews?.length ?? 0})
              </p>
            </div>
            {!reviews || reviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">No reviews yet.</p>
            ) : (
              <div>
                {reviews.map((r) => (
                  <ReviewCard key={r.id} review={r} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Right column: Review form ── */}
        <div className="bg-background">
          <div className="sticky top-20 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-3 h-3 bg-primary" />
              <p className="label-caps font-bold">Leave a Review</p>
            </div>

            {sessionCheck?.hasReviewed ? (
              <div className="border border-border p-5">
                <div className="w-4 h-4 bg-primary mb-3" />
                <p className="font-semibold text-sm mb-1">Already reviewed</p>
                <p className="text-xs text-muted-foreground">
                  You have already submitted a review for this restaurant in this session.
                  Only one review per restaurant per session is permitted.
                </p>
              </div>
            ) : (
              <ReviewForm restaurantId={restaurantId} onSuccess={handleReviewSuccess} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
