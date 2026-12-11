CREATE TABLE "courses"."lesson_resources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lesson_id" uuid NOT NULL,
	"title" varchar(255) NOT NULL,
	"type" varchar(24) NOT NULL,
	"url" varchar(2048) NOT NULL,
	"description" text,
	"sort_index" integer DEFAULT 0 NOT NULL,
	"click_count" integer DEFAULT 0 NOT NULL,
	"last_clicked_at" timestamp,
	"archived_at" timestamp,
	"created_by" text,
	"updated_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "lesson_resources_click_count_chk" CHECK ("courses"."lesson_resources"."click_count" >= 0)
);
--> statement-breakpoint
ALTER TABLE "courses"."lesson_resources" ADD CONSTRAINT "lesson_resources_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "courses"."lessons"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "courses"."lesson_resources" ADD CONSTRAINT "lesson_resources_created_by_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "app_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "courses"."lesson_resources" ADD CONSTRAINT "lesson_resources_updated_by_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "app_auth"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "lesson_resources_lesson_active_sort_idx" ON "courses"."lesson_resources" USING btree ("lesson_id","sort_index") WHERE "courses"."lesson_resources"."archived_at" IS NULL;--> statement-breakpoint
CREATE INDEX "lesson_resources_lesson_archived_idx" ON "courses"."lesson_resources" USING btree ("lesson_id","archived_at");