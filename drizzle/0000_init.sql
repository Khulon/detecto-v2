CREATE TABLE "puzzles" (
	"id" serial PRIMARY KEY NOT NULL,
	"publish_date" date NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"scenario" text NOT NULL,
	"solution" text NOT NULL,
	"points" jsonb NOT NULL,
	"difficulty" smallint NOT NULL,
	"deleted" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "puzzles_difficulty_range" CHECK ("puzzles"."difficulty" between 1 and 5)
);
--> statement-breakpoint
CREATE TABLE "question_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"puzzle_id" integer NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"points" jsonb NOT NULL,
	"closeness" smallint NOT NULL,
	"latency_ms" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"count" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ratings" (
	"id" serial PRIMARY KEY NOT NULL,
	"puzzle_id" integer NOT NULL,
	"voter" text NOT NULL,
	"rating" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ratings_rating_range" CHECK ("ratings"."rating" between 1 and 5)
);
--> statement-breakpoint
ALTER TABLE "question_log" ADD CONSTRAINT "question_log_puzzle_id_puzzles_id_fk" FOREIGN KEY ("puzzle_id") REFERENCES "public"."puzzles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ratings" ADD CONSTRAINT "ratings_puzzle_id_puzzles_id_fk" FOREIGN KEY ("puzzle_id") REFERENCES "public"."puzzles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "puzzles_publish_date_key" ON "puzzles" USING btree ("publish_date");--> statement-breakpoint
CREATE INDEX "question_log_puzzle_idx" ON "question_log" USING btree ("puzzle_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "ratings_puzzle_voter_key" ON "ratings" USING btree ("puzzle_id","voter");