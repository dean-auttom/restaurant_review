import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import {
  restaurantRepo,
  reviewRepo,
  DatabaseConnectionError,
  ValidationError,
  DuplicateReviewError,
} from "./db";

// ─────────────────────────────────────────────────────────────────────────────
// Utility: count words in a string (server-side validation for FR9)
// ─────────────────────────────────────────────────────────────────────────────
function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

// ─────────────────────────────────────────────────────────────────────────────
// Utility: map overall rating label to numeric score for aggregation
// ─────────────────────────────────────────────────────────────────────────────
const RATING_SCORE_MAP: Record<string, number> = {
  Excellent: 5,
  "Very Good": 4,
  Average: 3,
  Poor: 2,
  Terrible: 1,
};

// ─────────────────────────────────────────────────────────────────────────────
// Zod input schemas
// ─────────────────────────────────────────────────────────────────────────────

const filterSchema = z.object({
  cuisineType: z.string().optional(),
  occasion: z.string().optional(),
  diningOption: z.string().optional(),
});

const reviewSubmitSchema = z.object({
  restaurantId: z.number().int().positive(),
  reviewerName: z.string().max(128).optional(),
  foodQuality: z.number().int().min(1).max(5),
  ambiance: z.number().int().min(1).max(5),
  serviceQuality: z.number().int().min(1).max(5),
  cleanliness: z.number().int().min(1).max(5),
  speedOfService: z.number().int().min(1).max(5),
  valueForMoney: z.number().int().min(1).max(5),
  overallRating: z.enum(["Excellent", "Very Good", "Average", "Poor", "Terrible"]),
  reviewText: z.string().max(2000).optional(),
});

// ─────────────────────────────────────────────────────────────────────────────
// Restaurant router
// ─────────────────────────────────────────────────────────────────────────────

const restaurantRouter = router({
  list: publicProcedure.input(filterSchema).query(async ({ input }) => {
    try {
      const results = await restaurantRepo.findFiltered({
        cuisineType: input.cuisineType,
        occasion: input.occasion,
        diningOption: input.diningOption,
      });
      return results;
    } catch (error) {
      if (error instanceof DatabaseConnectionError) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      }
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch restaurants" });
    }
  }),

  getById: publicProcedure.input(z.object({ id: z.number().int().positive() })).query(async ({ input }) => {
    try {
      const restaurant = await restaurantRepo.findById(input.id);
      if (!restaurant) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Restaurant not found" });
      }
      return restaurant;
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      if (error instanceof DatabaseConnectionError) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      }
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch restaurant" });
    }
  }),
});

// ─────────────────────────────────────────────────────────────────────────────
// Review router
// ─────────────────────────────────────────────────────────────────────────────

const reviewRouter = router({
  getByRestaurant: publicProcedure
    .input(z.object({ restaurantId: z.number().int().positive() }))
    .query(async ({ input }) => {
      try {
        return await reviewRepo.findByRestaurant(input.restaurantId);
      } catch (error) {
        if (error instanceof DatabaseConnectionError) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
        }
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch reviews" });
      }
    }),

  /**
   * Check if the current session has already reviewed a restaurant.
   * Uses HTTP session cookie for tracking (Feature 7 / NFR3).
   */
  hasReviewed: publicProcedure
    .input(z.object({ restaurantId: z.number().int().positive() }))
    .query(async ({ input, ctx }) => {
      const sessionId = (ctx.req as any).cookies?.["rrs_session"] ?? "";
      if (!sessionId) return { hasReviewed: false };
      try {
        const has = await reviewRepo.hasSessionReviewed(input.restaurantId, sessionId);
        return { hasReviewed: has };
      } catch {
        return { hasReviewed: false };
      }
    }),

  /**
   * Submit a new review.
   * Demonstrates:
   *   - Server-side 100-word validation (FR9)
   *   - Session/cookie duplicate-review prevention (Feature 7)
   *   - Async rating recalculation (Feature 6)
   *   - Custom error/exception handling (OOP requirement)
   */
  submit: publicProcedure.input(reviewSubmitSchema).mutation(async ({ input, ctx }) => {
    try {
      // ── 1. Resolve or create session ID from cookie ──────────────────────
      let sessionId: string = (ctx.req as any).cookies?.["rrs_session"] ?? "";
      if (!sessionId) {
        sessionId = `rrs_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        ctx.res.cookie("rrs_session", sessionId, {
          httpOnly: true,
          sameSite: "none",
          secure: true,
          maxAge: 60 * 60 * 24 * 30, // 30 days
          path: "/",
        });
      }

      // ── 2. Duplicate review guard ────────────────────────────────────────
      const alreadyReviewed = await reviewRepo.hasSessionReviewed(input.restaurantId, sessionId);
      if (alreadyReviewed) {
        throw new DuplicateReviewError();
      }

      // ── 3. Server-side 100-word validation ───────────────────────────────
      if (input.reviewText) {
        const wordCount = countWords(input.reviewText);
        if (wordCount > 100) {
          throw new ValidationError(
            `Review text exceeds the 100-word limit (${wordCount} words submitted).`
          );
        }
      }

      // ── 4. Verify restaurant exists ──────────────────────────────────────
      const restaurant = await restaurantRepo.findById(input.restaurantId);
      if (!restaurant) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Restaurant not found" });
      }

      // ── 5. Persist the review ────────────────────────────────────────────
      const overallScore = RATING_SCORE_MAP[input.overallRating] ?? 3;
      await reviewRepo.save({
        restaurantId: input.restaurantId,
        sessionId,
        reviewerName: input.reviewerName ?? null,
        foodQuality: input.foodQuality,
        ambiance: input.ambiance,
        serviceQuality: input.serviceQuality,
        cleanliness: input.cleanliness,
        speedOfService: input.speedOfService,
        valueForMoney: input.valueForMoney,
        overallRating: input.overallRating,
        overallScore,
        reviewText: input.reviewText ?? null,
      });

      // ── 6. Async aggregate recalculation (non-blocking) ──────────────────
      // We deliberately do NOT await this so the response returns immediately,
      // demonstrating async/non-blocking handling as required by the assignment.
      restaurantRepo.recalculateAggregates(input.restaurantId).catch((err) => {
        console.error("[ReviewSubmit] Aggregate recalculation failed:", err);
      });

      return { success: true, sessionId };
    } catch (error) {
      if (error instanceof TRPCError) throw error;
      if (error instanceof DuplicateReviewError) {
        throw new TRPCError({ code: "CONFLICT", message: error.message });
      }
      if (error instanceof ValidationError) {
        throw new TRPCError({ code: "BAD_REQUEST", message: error.message });
      }
      if (error instanceof DatabaseConnectionError) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: error.message });
      }
      console.error("[ReviewSubmit] Unexpected error:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to submit review" });
    }
  }),
});

// ─────────────────────────────────────────────────────────────────────────────
// Root router
// ─────────────────────────────────────────────────────────────────────────────

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  restaurants: restaurantRouter,
  reviews: reviewRouter,
});

export type AppRouter = typeof appRouter;
