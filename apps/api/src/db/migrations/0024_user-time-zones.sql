CREATE TYPE "public"."time_zone_mode" AS ENUM('auto', 'manual');--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "time_zone" text DEFAULT 'Europe/Rome' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "time_zone_mode" time_zone_mode DEFAULT 'auto' NOT NULL;--> statement-breakpoint
-- Permesso kept the browser's timezone per subscription; it becomes the
-- account's. 'UTC' was that column's default, so it says nothing.
UPDATE "users" SET "time_zone" = "permesso_subscriptions"."timezone"
FROM "permesso_subscriptions"
WHERE "permesso_subscriptions"."user_id" = "users"."id"
	AND "permesso_subscriptions"."timezone" <> 'UTC';
