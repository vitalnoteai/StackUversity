CREATE TABLE `progress` (
	`owner` text NOT NULL,
	`item` text NOT NULL,
	`at` integer NOT NULL,
	`data` text NOT NULL,
	PRIMARY KEY(`owner`, `item`)
);
