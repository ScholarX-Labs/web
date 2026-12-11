import { z } from "zod";

const isoDateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected ISO date string in YYYY-MM-DD format")
  .refine((value) => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)), {
    message: "Invalid calendar date",
  });

const httpUrlString = z
  .string()
  .url()
  .refine(
    (value) => value.startsWith("https://") || value.startsWith("http://"),
    { message: "URL must use http:// or https://" },
  );

const impactMetricSchema = z.object({
  id: z.enum([
    "studentsReached",
    "ambassadors",
    "governorates",
    "communityContacts",
  ]),
  value: z.number().int().positive(),
  suffix: z.string().default("+"),
});

export const siteContentSchema = z.object({
  impactMetrics: z.array(impactMetricSchema).min(1),
  summit: z.object({
    edition: z.string().min(4),
    isoDate: isoDateString,
    registrationStatus: z.enum(["closed", "waitlist", "open"]),
    ticketUrl: httpUrlString.nullable(),
    locationName: z.string().min(1).nullable(),
    lastEdition: z.object({
      year: z.string().min(4),
      students: z.number().int().positive(),
      speakers: z.number().int().positive(),
    }),
  }),
  bootcampCohort: z.object({
    name: z.string().min(1),
    startIsoDate: isoDateString.nullable(),
    durationWeeks: z.number().int().positive(),
    format: z.enum(["online", "hybrid", "in_person"]),
    seats: z.number().int().positive().nullable(),
    priceEgp: z.number().nonnegative().nullable(),
    applyUrl: httpUrlString.nullable(),
    status: z.enum(["waitlist", "open", "closed"]),
  }),
  contactInfo: z.object({
    email: z.string().email(),
    phoneDisplay: z.string().min(6),
    phoneHref: z.string().startsWith("tel:"),
  }),
  socialLinks: z.object({
    linkedin: httpUrlString,
    facebook: httpUrlString,
    instagram: httpUrlString,
    whatsappChannel: httpUrlString.nullable(),
  }),
  featureFlags: z.object({
    showLegalLinks: z.boolean(),
  }),
});

export type SiteContentConfig = z.infer<typeof siteContentSchema>;
export type ImpactMetricConfig = z.infer<typeof impactMetricSchema>;

const rawSiteContent = {
  impactMetrics: [
    { id: "studentsReached", value: 20_000, suffix: "+" },
    { id: "ambassadors", value: 120, suffix: "+" },
    { id: "governorates", value: 10, suffix: "+" },
    { id: "communityContacts", value: 13_000, suffix: "+" },
  ],
  summit: {
    edition: "2027",
    isoDate: "2027-07-20",
    registrationStatus: "closed",
    ticketUrl: null,
    locationName: null,
    lastEdition: {
      year: "2026",
      students: 1_200,
      speakers: 70,
    },
  },
  bootcampCohort: {
    name: "Scholarship Bootcamp",
    startIsoDate: null,
    durationWeeks: 6,
    format: "online",
    seats: null,
    priceEgp: null,
    applyUrl: null,
    status: "waitlist",
  },
  contactInfo: {
    email: "scholarx.eg@gmail.com",
    phoneDisplay: "+(20) 1012072516",
    phoneHref: "tel:+201012072516",
  },
  socialLinks: {
    linkedin: "https://www.linkedin.com/company/scholarx0",
    facebook: "https://www.facebook.com/ScholarX.eg/",
    instagram: "https://www.instagram.com/scholarx.eg/",
    whatsappChannel: null,
  },
  featureFlags: {
    showLegalLinks: false,
  },
} as const satisfies SiteContentConfig;

export const SITE_CONTENT: Readonly<SiteContentConfig> =
  siteContentSchema.parse(rawSiteContent);
