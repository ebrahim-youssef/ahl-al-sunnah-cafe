CREATE TABLE `feedback` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`type` text NOT NULL,
	`rating` integer,
	`message` text NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`publishing_consent` integer DEFAULT false NOT NULL,
	`hidden` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	CONSTRAINT "feedback_type" CHECK("feedback"."type" IN ('suggestion', 'complaint', 'general')),
	CONSTRAINT "feedback_rating" CHECK("feedback"."rating" IS NULL OR "feedback"."rating" BETWEEN 1 AND 5),
	CONSTRAINT "feedback_general_has_rating" CHECK("feedback"."type" <> 'general' OR "feedback"."rating" IS NOT NULL),
	CONSTRAINT "feedback_consent_general_only" CHECK("feedback"."type" = 'general' OR "feedback"."publishing_consent" = 0)
);
--> statement-breakpoint
CREATE INDEX `feedback_created_at` ON `feedback` (`created_at`);