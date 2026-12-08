ALTER TABLE "workout_goals" DROP CONSTRAINT "workout_goals_user_id_exercise_type_unique";--> statement-breakpoint
ALTER TABLE "workout_goals" ADD COLUMN "month" text;--> statement-breakpoint
-- Goals become monthly, and a month without its own goal keeps the one before
-- it. The single goal an account had so far starts at its first push-ups (or
-- sign-up), so every month already logged keeps showing it. A day earlier
-- covers every timezone, since the month is read here in UTC.
UPDATE "workout_goals" SET "month" = to_char(
	LEAST(
		(SELECT "created_at" FROM "users" WHERE "users"."id" = "workout_goals"."user_id"),
		(
			SELECT min("created_at") FROM "workout_sets"
			WHERE "workout_sets"."user_id" = "workout_goals"."user_id"
				AND "workout_sets"."exercise_type" = "workout_goals"."exercise_type"
		)
	) - interval '1 day',
	'YYYY-MM'
);--> statement-breakpoint
ALTER TABLE "workout_goals" ALTER COLUMN "month" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "workout_goals" ADD CONSTRAINT "workout_goals_user_id_exercise_type_month_unique" UNIQUE("user_id","exercise_type","month");--> statement-breakpoint
ALTER TABLE "workout_goals" ADD CONSTRAINT "workout_goals_month_format" CHECK ("workout_goals"."month" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$');
