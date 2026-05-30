# Restaurant Review System — TODO

## Database & Backend
- [x] Extend drizzle schema with restaurants, reviews tables
- [x] Apply schema migration via webdev_execute_sql
- [x] Add db query helpers in server/db.ts (OOP repository pattern)
- [x] Add tRPC routers: restaurants.list, restaurants.getById, reviews.submit, reviews.getByRestaurant, reviews.hasReviewed
- [x] Server-side 100-word validation in review submission
- [x] Session/cookie tracking to block duplicate reviews per restaurant per session
- [x] Async rating recalculation after review submission (non-blocking)
- [x] Seed database with 12 diverse sample restaurants
- [x] Install and configure cookie-parser middleware

## Frontend
- [x] Global CSS: International Typographic Style (white, red, black, grid)
- [x] Top navigation bar
- [x] Restaurant listing page with cards grid
- [x] Multi-filter sidebar (food type: Asian/Caribbean/Oriental/Italian/American/Traditional; occasion: Family Meal/Kids Meals/Business Lunches/View; dining: Breakfast/Lunch/Dinner/Supper/Take Out)
- [x] Restaurant detail page with aggregated ratings for all 6 metrics
- [x] Review submission form with 6 metric sliders (1–5 scale)
- [x] Overall rating selector (Excellent, Very Good, Average, Poor, Terrible)
- [x] Free-text review with live word counter + 100-word enforcement (red error feedback)
- [x] Session-based duplicate review blocking in UI ("Already reviewed" panel)
- [x] Responsive layout (mobile + desktop)

## OOP / Academic Requirements
- [x] Abstract BaseRepository class (interface pattern in TypeScript)
- [x] Inheritance: RestaurantRepository and ReviewRepository extend BaseRepository
- [x] Custom error classes: DatabaseConnectionError, ValidationError, DuplicateReviewError
- [x] Async handling demonstrated (non-blocking recalculateAggregates with .catch())
- [x] HTTP/Cookies/Sessions: rrs_session cookie, cookie-parser, duplicate blocking

## Tests & Verification
- [x] Vitest: 100-word limit boundary test (exactly 100 words passes, 101 fails)
- [x] Vitest: rating submission procedure test
- [x] Vitest: duplicate review session block test
- [x] Vitest: all 5 overall rating labels accepted
- [x] Vitest: metric slider range validation (1–5)
- [x] Vitest: restaurant listing and filtering
- [x] All 28 tests pass

## Documentation
- [x] Requirements Specification (Functional + Non-Functional)
- [x] Quality Control Documentation (Gantt, Risk Register, Skills Matrix)
- [x] Test Documentation (Black Box + White Box test cases)
- [x] User Guide and Technical Documentation
- [x] Team Activity Record / Meeting Log
- [x] Viva Primer Study Guide
