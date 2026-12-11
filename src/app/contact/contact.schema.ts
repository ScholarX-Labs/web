import { z } from "zod";

export const INQUIRY_TYPES = [
  "student_support",
  "partnership",
  "sponsorship",
  "general",
] as const;

export type InquiryType = (typeof INQUIRY_TYPES)[number];

const INQUIRY_TYPE_ALIASES: Record<string, InquiryType> = {
  student_support: "student_support",
  student: "student_support",
  bootcamp: "student_support",
  summit: "general",
  partnership: "partnership",
  partnerships: "partnership",
  sponsorship: "sponsorship",
  sponsor: "sponsorship",
  general: "general",
};

export function normalizeInquiryType(raw?: string | null): InquiryType {
  if (!raw) return "general";
  return INQUIRY_TYPE_ALIASES[raw.trim().toLowerCase()] ?? "general";
}

// Schema without custom messages — used by the API route for server-side validation.
// Backward-compatible: omits `inquiryType` in legacy payloads and defaults to `"general"`.
export const contactSchema = z.object({
  firstName: z.string().trim().min(1).max(50),
  lastName: z.string().trim().min(1).max(50),
  email: z.string().trim().pipe(z.email()),
  phoneNumber: z
    .string()
    .trim()
    .max(25)
    .optional()
    .transform((v) => v || undefined),
  inquiryType: z.enum(INQUIRY_TYPES).default("general"),
  message: z.string().trim().min(10).max(2000),
});

export type ContactSchemaMessages = {
  firstNameRequired: string;
  firstNameMax: string;
  lastNameRequired: string;
  lastNameMax: string;
  emailInvalid: string;
  phoneNumberMax: string;
  messageMin: string;
  messageMax: string;
};

export function createContactSchema(messages: ContactSchemaMessages) {
  return z.object({
    firstName: z
      .string()
      .trim()
      .min(1, { message: messages.firstNameRequired })
      .max(50, { message: messages.firstNameMax }),
    lastName: z
      .string()
      .trim()
      .min(1, { message: messages.lastNameRequired })
      .max(50, { message: messages.lastNameMax }),
    email: z
      .string()
      .trim()
      .pipe(z.email({ message: messages.emailInvalid })),
    phoneNumber: z
      .string()
      .trim()
      .max(25, { message: messages.phoneNumberMax })
      .optional()
      .transform((value) => (value ? value : undefined)),
    inquiryType: z.enum(INQUIRY_TYPES).default("general"),
    message: z
      .string()
      .trim()
      .min(10, { message: messages.messageMin })
      .max(2000, { message: messages.messageMax }),
  });
}

export type ContactFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  inquiryType: InquiryType;
  message: string;
};

export type ContactFormInput = Omit<ContactFormValues, "inquiryType"> & {
  inquiryType?: InquiryType;
};
