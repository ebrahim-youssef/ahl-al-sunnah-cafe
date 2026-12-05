CREATE TABLE `feedback_rate_limit` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`ip_hash` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `feedback_rate_limit_ip_hash_created_at` ON `feedback_rate_limit` (`ip_hash`,`created_at`);--> statement-breakpoint
CREATE INDEX `feedback_rate_limit_created_at` ON `feedback_rate_limit` (`created_at`);