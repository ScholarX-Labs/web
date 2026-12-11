DO $$ BEGIN
  CREATE TYPE "public"."inquiry_type_enum" AS ENUM('student_support', 'partnership', 'sponsorship', 'general');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;--> statement-breakpoint
ALTER TABLE "contact_us" ADD COLUMN IF NOT EXISTS "inquiry_type" "inquiry_type_enum" DEFAULT 'general' NOT NULL;
