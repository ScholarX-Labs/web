import assert from "node:assert/strict";
import test from "node:test";
import {
  createLessonResourceSchema,
  extractDestinationHost,
  isGoogleDriveOrDocsUrl,
  reorderLessonResourcesSchema,
  suggestResourceTypeFromUrl,
  updateLessonResourceSchema,
  validatePublicHttpsUrl,
} from "./lesson-resource.schemas";

test("validatePublicHttpsUrl accepts valid public https URLs", () => {
  const validUrls = [
    "https://drive.google.com/file/d/1AbC/view?usp=sharing",
    "https://docs.google.com/presentation/d/123/edit#slide=id.p1",
    "https://www.notion.so/scholarship-guide-1234",
    "https://youtu.be/dQw4w9WgXcQ",
    "https://example.org/files/syllabus.pdf",
  ];

  for (const url of validUrls) {
    assert.equal(validatePublicHttpsUrl(url).valid, true, `Expected valid: ${url}`);
  }
});

test("validatePublicHttpsUrl rejects insecure schemes, credentials, and private/internal hosts", () => {
  const invalidUrls = [
    "",
    "   ",
    "http://drive.google.com/file/d/123/view",
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "//drive.google.com/file/d/123",
    "https://user:secret@example.com/resource.pdf",
    "https://token@example.com/resource.pdf",
    "https://localhost/admin",
    "https://localhost:3000/test",
    "https://127.0.0.1/secret",
    "https://10.0.0.15/internal",
    "https://172.16.4.2/internal",
    "https://192.168.1.5/router",
    "https://169.254.169.254/latest/meta-data",
    "https://[::1]/loopback",
    "https://[fe80::1]/link-local",
    "https://[fc00::1]/ula",
    "https://[::ffff:127.0.0.1]/mapped",
    "https://service.local/api",
    "https://metrics.internal/status",
    "https://singlelabel/path",
    `https://example.com/${"a".repeat(2040)}`,
    "https://example.com/bad\u0007control",
  ];

  for (const url of invalidUrls) {
    assert.equal(validatePublicHttpsUrl(url).valid, false, `Expected invalid: ${url}`);
  }
});

test("createLessonResourceSchema normalizes blanks and validates fields", () => {
  const parsed = createLessonResourceSchema.parse({
    title: "  Week 1 Slides  ",
    type: "slides",
    url: "  https://docs.google.com/presentation/d/abc/edit  ",
    description: "   ",
  });

  assert.equal(parsed.title, "Week 1 Slides");
  assert.equal(parsed.description, null);
  assert.equal(parsed.url, "https://docs.google.com/presentation/d/abc/edit");

  assert.equal(
    createLessonResourceSchema.safeParse({
      title: "",
      type: "link",
      url: "https://example.com/guide",
    }).success,
    false,
  );
});

test("updateLessonResourceSchema rejects empty patch payloads", () => {
  assert.equal(updateLessonResourceSchema.safeParse({}).success, false);
  assert.equal(
    updateLessonResourceSchema.safeParse({ title: "Updated Checklist" }).success,
    true,
  );
});

test("reorderLessonResourcesSchema requires unique valid UUIDs", () => {
  const idA = "11111111-1111-4111-8111-111111111111";
  const idB = "22222222-2222-4222-8222-222222222222";

  assert.equal(
    reorderLessonResourcesSchema.safeParse({ orderedIds: [idA, idB] }).success,
    true,
  );
  assert.equal(
    reorderLessonResourcesSchema.safeParse({ orderedIds: [idA, idA] }).success,
    false,
  );
  assert.equal(
    reorderLessonResourcesSchema.safeParse({ orderedIds: [] }).success,
    false,
  );
  assert.equal(
    reorderLessonResourcesSchema.safeParse({ orderedIds: ["not-a-uuid"] }).success,
    false,
  );
});

test("URL helpers suggest resource types, extract hosts, and detect Drive URLs", () => {
  assert.equal(
    suggestResourceTypeFromUrl("https://docs.google.com/presentation/d/1/edit"),
    "slides",
  );
  assert.equal(
    suggestResourceTypeFromUrl("https://docs.google.com/document/d/1/edit"),
    "document",
  );
  assert.equal(suggestResourceTypeFromUrl("https://www.notion.so/guide"), "document");
  assert.equal(suggestResourceTypeFromUrl("https://youtu.be/xyz"), "video");
  assert.equal(suggestResourceTypeFromUrl("https://cdn.example.org/deck.pdf"), "pdf");
  assert.equal(suggestResourceTypeFromUrl("https://scholarships.org/apply"), "link");
  assert.equal(suggestResourceTypeFromUrl("http://insecure.org/file.pdf"), null);

  assert.equal(
    extractDestinationHost("https://drive.google.com/file/d/1/view?resourcekey=secret"),
    "drive.google.com",
  );
  assert.equal(isGoogleDriveOrDocsUrl("https://drive.google.com/open?id=123"), true);
  assert.equal(isGoogleDriveOrDocsUrl("https://youtube.com/watch?v=123"), false);
});
