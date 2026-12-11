import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { contactSchema, normalizeInquiryType } from "./contact.schema";

const BASE_PAYLOAD = {
  firstName: "Amina",
  lastName: "Hassan",
  email: "amina@example.com",
  message: "I would love to learn more about ScholarX Bootcamp.",
};

describe("contactSchema", () => {
  it("defaults inquiryType to 'general' for backward-compatible legacy payloads", () => {
    const parsed = contactSchema.safeParse(BASE_PAYLOAD);
    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.inquiryType, "general");
    }
  });

  it("accepts all valid inquiryType enum values", () => {
    for (const type of [
      "student_support",
      "partnership",
      "sponsorship",
      "general",
    ] as const) {
      const parsed = contactSchema.safeParse({
        ...BASE_PAYLOAD,
        inquiryType: type,
      });
      assert.equal(parsed.success, true);
      if (parsed.success) {
        assert.equal(parsed.data.inquiryType, type);
      }
    }
  });

  it("rejects unknown inquiryType values", () => {
    const parsed = contactSchema.safeParse({
      ...BASE_PAYLOAD,
      inquiryType: "invalid_channel",
    });
    assert.equal(parsed.success, false);
  });
});

describe("normalizeInquiryType", () => {
  it("maps valid query params and aliases safely, defaulting to general", () => {
    assert.equal(normalizeInquiryType("student_support"), "student_support");
    assert.equal(normalizeInquiryType("bootcamp"), "student_support");
    assert.equal(normalizeInquiryType("partnership"), "partnership");
    assert.equal(normalizeInquiryType("sponsorship"), "sponsorship");
    assert.equal(normalizeInquiryType("unknown"), "general");
    assert.equal(normalizeInquiryType(null), "general");
  });
});
