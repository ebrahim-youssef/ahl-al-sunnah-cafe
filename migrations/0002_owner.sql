CREATE TABLE `owner` (
	`id` integer PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`password_hash` text NOT NULL,
	`salt` text NOT NULL,
	`password_changed_at` integer NOT NULL,
	CONSTRAINT "owner_singleton" CHECK("owner"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE `owner_session` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`owner_id` integer NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	FOREIGN KEY (`owner_id`) REFERENCES `owner`(`id`) ON UPDATE no action ON DELETE cascade
);
