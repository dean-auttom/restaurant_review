import { useState, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { OVERALL_RATINGS, METRIC_LABELS, type OverallRating } from "../../../shared/constants";

interface ReviewFormProps {
  restaurantId: number;
  onSuccess: () => void;
}

const RATING_SCORE_DISPLAY: Record<string, string> = {
  Excellent: "5 — Excellent",
  "Very Good": "4 — Very Good",
  Average: "3 — Average",
  Poor: "2 — Poor",
  Terrible: "1 — Terrible",
};

/** Count words in a string — mirrors server-side logic */
function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

const MAX_WORDS = 100;

export default function ReviewForm({ restaurantId, onSuccess }: ReviewFormProps) {
  const [reviewerName, setReviewerName] = useState("");
  const [metrics, setMetrics] = useState({
    foodQuality: 3,
    ambiance: 3,
    serviceQuality: 3,
    cleanliness: 3,
    speedOfService: 3,
    valueForMoney: 3,
  });
  const [overallRating, setOverallRating] = useState<OverallRating>("Average");
  const [reviewText, setReviewText] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const wordCount = countWords(reviewText);
  const wordCountExceeded = wordCount > MAX_WORDS;
  const wordsRemaining = MAX_WORDS - wordCount;

  const utils = trpc.useUtils();

  const submitMutation = trpc.reviews.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Review submitted successfully!");
      // Invalidate queries to trigger async aggregate refresh
      utils.restaurants.getById.invalidate({ id: restaurantId });
      utils.reviews.getByRestaurant.invalidate({ restaurantId });
      onSuccess();
    },
    onError: (err) => {
      if (err.data?.code === "CONFLICT") {
        toast.error("You have already reviewed this restaurant in this session.");
      } else if (err.data?.code === "BAD_REQUEST") {
        toast.error(err.message);
      } else {
        toast.error("Failed to submit review. Please try again.");
      }
    },
  });

  const handleMetricChange = useCallback(
    (key: keyof typeof metrics, value: number) => {
      setMetrics((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (wordCountExceeded) {
      toast.error(`Review exceeds the 100-word limit (${wordCount} words).`);
      return;
    }
    submitMutation.mutate({
      restaurantId,
      reviewerName: reviewerName.trim() || undefined,
      ...metrics,
      overallRating,
      reviewText: reviewText.trim() || undefined,
    });
  };

  if (submitted) {
    return (
      <div className="border border-border p-8 text-center fade-in">
        <div className="w-8 h-8 bg-primary mx-auto mb-4" />
        <h3 className="font-bold text-base mb-2">Thank you for your review!</h3>
        <p className="text-sm text-muted-foreground">
          Your review has been submitted and ratings are being updated.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-0">
      {/* Reviewer name */}
      <div className="border-b border-border pb-6 mb-6">
        <label className="label-caps text-muted-foreground block mb-2">
          Your Name <span className="text-muted-foreground/60">(optional)</span>
        </label>
        <input
          type="text"
          value={reviewerName}
          onChange={(e) => setReviewerName(e.target.value)}
          placeholder="Anonymous"
          maxLength={128}
          className="w-full border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:border-foreground transition-colors"
        />
      </div>

      {/* Metric sliders */}
      <div className="border-b border-border pb-6 mb-6">
        <p className="label-caps text-muted-foreground mb-5">Rate Each Metric (1–5)</p>
        <div className="space-y-5">
          {METRIC_LABELS.map(({ key, label }) => {
            const val = metrics[key as keyof typeof metrics];
            return (
              <div key={key}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">{label}</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <div
                        key={n}
                        className={`w-2 h-2 transition-colors duration-100 ${
                          n <= val ? "bg-primary" : "bg-muted"
                        }`}
                      />
                    ))}
                    <span className="ml-2 font-black text-sm w-4 text-right">{val}</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={val}
                  onChange={(e) =>
                    handleMetricChange(key as keyof typeof metrics, Number(e.target.value))
                  }
                  aria-label={label}
                />
                <div className="flex justify-between mt-1">
                  <span className="label-caps text-muted-foreground/60">Poor</span>
                  <span className="label-caps text-muted-foreground/60">Excellent</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Overall rating */}
      <div className="border-b border-border pb-6 mb-6">
        <p className="label-caps text-muted-foreground mb-3">Overall Rating</p>
        <div className="grid grid-cols-1 gap-px bg-border">
          {OVERALL_RATINGS.map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => setOverallRating(rating)}
              className={`text-left px-4 py-3 text-sm font-medium transition-colors duration-100 btn-press ${
                overallRating === rating
                  ? "bg-primary text-white"
                  : "bg-background text-foreground hover:bg-secondary"
              }`}
            >
              {RATING_SCORE_DISPLAY[rating]}
            </button>
          ))}
        </div>
      </div>

      {/* Text review with live word counter */}
      <div className="border-b border-border pb-6 mb-6">
        <div className="flex items-center justify-between mb-2">
          <label className="label-caps text-muted-foreground">
            Written Review <span className="text-muted-foreground/60">(optional, max 100 words)</span>
          </label>
          {/* Live word counter */}
          <span
            className={`label-caps font-bold transition-colors duration-150 ${
              wordCountExceeded
                ? "text-primary"
                : wordCount >= 80
                ? "text-amber-600"
                : "text-muted-foreground"
            }`}
          >
            {wordCount} / {MAX_WORDS}
          </span>
        </div>
        <textarea
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          rows={5}
          placeholder="Share your experience in up to 100 words…"
          className={`w-full border bg-background px-3 py-2 text-sm focus:outline-none transition-colors resize-none ${
            wordCountExceeded
              ? "border-primary focus:border-primary"
              : "border-border focus:border-foreground"
          }`}
        />
        {/* Error feedback */}
        {wordCountExceeded && (
          <div className="mt-2 flex items-center gap-2">
            <div className="w-2 h-2 bg-primary flex-shrink-0" />
            <p className="text-xs text-primary font-semibold">
              Review exceeds the 100-word limit by {wordCount - MAX_WORDS} word{wordCount - MAX_WORDS !== 1 ? "s" : ""}.
              Please shorten your review before submitting.
            </p>
          </div>
        )}
        {!wordCountExceeded && wordCount > 0 && (
          <p className="text-xs text-muted-foreground mt-1">
            {wordsRemaining} word{wordsRemaining !== 1 ? "s" : ""} remaining
          </p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={submitMutation.isPending || wordCountExceeded}
        className="w-full bg-primary text-white py-4 font-bold text-sm uppercase tracking-widest hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 btn-press"
      >
        {submitMutation.isPending ? "Submitting…" : "Submit Review"}
      </button>
    </form>
  );
}
