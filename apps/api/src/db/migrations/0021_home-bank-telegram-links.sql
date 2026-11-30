CREATE TABLE "bank_telegram_links" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"chat_id" text,
	"link_token" text,
	"link_token_expires_at" timestamp,
	"linked_at" timestamp,
	CONSTRAINT "bank_telegram_links_chat_id_unique" UNIQUE("chat_id"),
	CONSTRAINT "bank_telegram_links_link_token_unique" UNIQUE("link_token")
);
--> statement-breakpoint
ALTER TABLE "bank_telegram_links" ADD CONSTRAINT "bank_telegram_links_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;