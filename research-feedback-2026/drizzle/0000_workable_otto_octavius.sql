CREATE TABLE `responses` (
	`id` text PRIMARY KEY NOT NULL,
	`survey` text NOT NULL,
	`answers` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `responses_survey_created` ON `responses` (`survey`,`created_at`);--> statement-breakpoint
CREATE TABLE `survey_settings` (
	`slug` text PRIMARY KEY NOT NULL,
	`closed` integer DEFAULT false NOT NULL
);
