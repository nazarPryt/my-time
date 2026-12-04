CREATE TYPE "public"."bank_subscription_unit" AS ENUM('day', 'week', 'month', 'year');--> statement-breakpoint
ALTER TYPE "public"."bank_transaction_source" ADD VALUE 'subscription';--> statement-breakpoint
CREATE TABLE "bank_subscriptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"account_id" uuid NOT NULL,
	"category_id" uuid,
	"name" text NOT NULL,
	"amount_minor" bigint NOT NULL,
	"unit" "bank_subscription_unit" NOT NULL,
	"every" integer NOT NULL,
	"anchor_on" date NOT NULL,
	"next_index" integer DEFAULT 0 NOT NULL,
	"next_due_on" date NOT NULL,
	"cancelled_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "bank_subscriptions_amount_positive" CHECK ("bank_subscriptions"."amount_minor" > 0),
	CONSTRAINT "bank_subscriptions_every_positive" CHECK ("bank_subscriptions"."every" > 0)
);
--> statement-breakpoint
ALTER TABLE "bank_transactions" ADD COLUMN "subscription_id" uuid;--> statement-breakpoint
ALTER TABLE "bank_transactions" ADD COLUMN "due_on" date;--> statement-breakpoint
ALTER TABLE "bank_subscriptions" ADD CONSTRAINT "bank_subscriptions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_subscriptions" ADD CONSTRAINT "bank_subscriptions_account_id_bank_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."bank_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_subscriptions" ADD CONSTRAINT "bank_subscriptions_category_id_bank_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."bank_categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_bank_subscriptions_user_id" ON "bank_subscriptions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_bank_subscriptions_account_id" ON "bank_subscriptions" USING btree ("account_id");--> statement-breakpoint
CREATE INDEX "idx_bank_subscriptions_next_due_on_active" ON "bank_subscriptions" USING btree ("next_due_on") WHERE "bank_subscriptions"."cancelled_at" is null;--> statement-breakpoint
ALTER TABLE "bank_transactions" ADD CONSTRAINT "bank_transactions_subscription_id_bank_subscriptions_id_fk" FOREIGN KEY ("subscription_id") REFERENCES "public"."bank_subscriptions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_bank_transactions_subscription_due_on" ON "bank_transactions" USING btree ("subscription_id","due_on") WHERE "bank_transactions"."subscription_id" is not null;