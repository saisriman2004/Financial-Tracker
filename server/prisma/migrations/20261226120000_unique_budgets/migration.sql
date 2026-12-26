-- One budget per category per month. Remove existing duplicates first,
-- keeping the most recently edited one.
DELETE FROM "Budget" b
USING "Budget" newer
WHERE b."userId" = newer."userId"
  AND b."category" = newer."category"
  AND b."month" = newer."month"
  AND b."year" = newer."year"
  AND (b."updatedAt" < newer."updatedAt" OR (b."updatedAt" = newer."updatedAt" AND b."id" < newer."id"));

CREATE UNIQUE INDEX "Budget_userId_category_month_year_key" ON "Budget"("userId", "category", "month", "year");
