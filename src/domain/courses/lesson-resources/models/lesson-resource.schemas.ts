import { z } from "zod";
import {
  LESSON_RESOURCE_TYPES,
  type AdminLessonResourceDto,
  type LearnerLessonResourceViewModel,
  type LessonResourceRecord,
  type LessonResourceType,
} from "../contracts/lesson-resource.types";

export const MAX_RESOURCE_TITLE_LENGTH = 255;
export const MAX_RESOURCE_DESCRIPTION_LENGTH = 500;
export const MAX_RESOURCE_URL_LENGTH = 2048;

const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
]);

function normalizeIpv4(hostname: string): number[] | null {
  const parts = hostname.split(".");
  if (parts.length !== 4) return null;

  const octets = parts.map((part) => {
    if (!/^\d+$/.test(part)) return -1;
    const num = Number(part);
    return num >= 0 && num <= 255 ? num : -1;
  });

  return octets.every((octet) => octet >= 0) ? octets : null;
}

function isPrivateOrReservedIpv4(octets: number[]): boolean {
  const [a, b] = octets;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return a >= 224;
}

function isPrivateOrReservedIpv6(hostname: string): boolean {
  const stripped = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!stripped.includes(":")) return false;
  if (stripped === "::" || stripped === "::1") return true;
  if (stripped.startsWith("fc") || stripped.startsWith("fd")) return true;
  if (/^fe[89ab][0-9a-f]:/.test(stripped)) return true;

  if (stripped.startsWith("::ffff:")) {
    const mapped = stripped.slice("::ffff:".length);
    const octets = normalizeIpv4(mapped);
    return octets ? isPrivateOrReservedIpv4(octets) : true;
  }
  return false;
}

/**
 * Validates that a URL is a clean public https:// URL without embedded credentials or internal hosts.
 */
export function validatePublicHttpsUrl(rawUrl: string): {
  valid: boolean;
  reason?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { valid: false, reason: "Resource URL is required." };
  if (trimmed.length > MAX_RESOURCE_URL_LENGTH) {
    return {
      valid: false,
      reason: `URL must be ${MAX_RESOURCE_URL_LENGTH} characters or fewer.`,
    };
  }
  if (CONTROL_CHAR_REGEX.test(trimmed)) {
    return { valid: false, reason: "URL cannot contain control characters." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, reason: "Enter a valid https:// URL." };
  }

  if (parsed.protocol !== "https:") {
    return { valid: false, reason: "Only https:// links are supported." };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, reason: "URLs cannot include embedded credentials." };
  }

  const host = parsed.hostname.toLowerCase();
  if (!host || BLOCKED_HOSTNAMES.has(host)) {
    return { valid: false, reason: "Localhost and internal hostnames are not allowed." };
  }

  if (host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".localhost")) {
    return { valid: false, reason: "Private domain suffixes are not allowed." };
  }

  if (isPrivateOrReservedIpv6(host)) {
    return { valid: false, reason: "Private or loopback IPv6 addresses are not allowed." };
  }

  const ipv4 = normalizeIpv4(host);
  if (ipv4) {
    if (isPrivateOrReservedIpv4(ipv4)) {
      return { valid: false, reason: "Private or loopback IPv4 addresses are not allowed." };
    }
    return { valid: true };
  }

  if (!host.includes(".") || host.startsWith(".") || host.endsWith(".")) {
    return { valid: false, reason: "Enter a public domain hostname." };
  }

  return { valid: true };
}

export const resourceTypeSchema = z.enum(LESSON_RESOURCE_TYPES);

export const resourceUrlSchema = z
  .string()
  .trim()
  .superRefine((value, ctx) => {
    const check = validatePublicHttpsUrl(value);
    if (!check.valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: check.reason ?? "Invalid URL",
      });
    }
  });

const nullableDescriptionSchema = z
  .string()
  .trim()
  .max(
    MAX_RESOURCE_DESCRIPTION_LENGTH,
    `Description must be ${MAX_RESOURCE_DESCRIPTION_LENGTH} characters or fewer.`,
  )
  .transform((val) => (val.length === 0 ? null : val))
  .nullable()
  .optional();

export const createLessonResourceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(
      MAX_RESOURCE_TITLE_LENGTH,
      `Title must be ${MAX_RESOURCE_TITLE_LENGTH} characters or fewer.`,
    ),
  type: resourceTypeSchema,
  url: resourceUrlSchema,
  description: nullableDescriptionSchema,
});

export const updateLessonResourceSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required.")
      .max(MAX_RESOURCE_TITLE_LENGTH)
      .optional(),
    type: resourceTypeSchema.optional(),
    url: resourceUrlSchema.optional(),
    description: nullableDescriptionSchema,
  })
  .refine(
    (payload) =>
      payload.title !== undefined ||
      payload.type !== undefined ||
      payload.url !== undefined ||
      payload.description !== undefined,
    { message: "Provide at least one field to update." },
  );

export const reorderLessonResourcesSchema = z.object({
  orderedIds: z
    .array(z.string().uuid("Each resource ID must be a valid UUID."))
    .min(1, "orderedIds cannot be empty.")
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "orderedIds must not contain duplicates.",
    }),
});

export function extractDestinationHost(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.toLowerCase();
  } catch {
    return "external";
  }
}

interface UrlTypeSuggestionRule {
  matches: (url: URL) => boolean;
  type: LessonResourceType;
}

const URL_TYPE_STRATEGIES: readonly UrlTypeSuggestionRule[] = [
  {
    type: "slides",
    matches: (url) =>
      (url.hostname === "docs.google.com" && url.pathname.includes("/presentation")) ||
      /\.(ppt|pptx|key)$/i.test(url.pathname),
  },
  {
    type: "document",
    matches: (url) =>
      (url.hostname === "docs.google.com" &&
        (url.pathname.includes("/document") || url.pathname.includes("/spreadsheets"))) ||
      url.hostname.endsWith("notion.site") ||
      url.hostname === "www.notion.so" ||
      url.hostname === "notion.so" ||
      /\.(doc|docx|csv|xlsx)$/i.test(url.pathname),
  },
  {
    type: "video",
    matches: (url) =>
      url.hostname === "youtu.be" ||
      url.hostname.endsWith("youtube.com") ||
      url.hostname.endsWith("vimeo.com") ||
      url.hostname.endsWith("loom.com"),
  },
  {
    type: "pdf",
    matches: (url) => /\.pdf$/i.test(url.pathname),
  },
];

/**
 * Suggests a default resource type based on known external host and extension patterns.
 */
export function suggestResourceTypeFromUrl(rawUrl: string): LessonResourceType | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") return null;
    for (const rule of URL_TYPE_STRATEGIES) {
      if (rule.matches(parsed)) return rule.type;
    }
    return "link";
  } catch {
    return null;
  }
}

const GOOGLE_WORKSPACE_HOSTS = new Set([
  "drive.google.com",
  "docs.google.com",
  "slides.google.com",
  "sheets.google.com",
]);

export function isGoogleDriveOrDocsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return GOOGLE_WORKSPACE_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function mapRecordToAdminDto(
  record: LessonResourceRecord,
): AdminLessonResourceDto {
  return {
    id: record.id,
    lessonId: record.lessonId,
    title: record.title,
    type: record.type,
    url: record.url,
    destinationHost: extractDestinationHost(record.url),
    description: record.description,
    sortIndex: record.sortIndex,
    clickCount: record.clickCount,
    lastClickedAt: record.lastClickedAt ? record.lastClickedAt.toISOString() : null,
    archivedAt: record.archivedAt ? record.archivedAt.toISOString() : null,
    createdBy: record.createdBy,
    updatedBy: record.updatedBy,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export function mapRecordToLearnerViewModel(
  record: LessonResourceRecord,
  courseId: string,
): LearnerLessonResourceViewModel {
  return {
    id: record.id,
    title: record.title,
    type: record.type,
    description: record.description,
    destinationHost: extractDestinationHost(record.url),
    openHref: `/api/courses/${courseId}/lessons/${record.lessonId}/resources/${record.id}/open`,
    sortIndex: record.sortIndex,
  };
}
