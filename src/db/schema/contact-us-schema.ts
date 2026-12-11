import { pgEnum, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const statusEnum = pgEnum("status_enum", ["pending", "resolved"]);

export const inquiryTypeEnum = pgEnum("inquiry_type_enum", [
  "student_support",
  "partnership",
  "sponsorship",
  "general",
]);

export const contactUs = pgTable("contact_us", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phoneNumber: text("phone_number"),
  message: text("message").notNull(),
  inquiryType: inquiryTypeEnum("inquiry_type").notNull().default("general"),
  status: statusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
