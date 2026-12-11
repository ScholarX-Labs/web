import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PDFDocument } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import arabicReshaper from "arabic-reshaper";
import { PdfLibCertificateRendererAdapter } from "./pdf-lib-certificate-renderer.adapter";
import { containsArabic, shapeCertificateText } from "./bidi-text";

test("bundled Arabic font covers all reshaped Arabic Presentation Forms glyphs", async () => {
  const fontBytes = readFileSync(
    join(process.cwd(), "public", "fonts", "certificates", "Amiri-Bold.ttf"),
  );
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const font = await doc.embedFont(fontBytes);
  const reshaped = arabicReshaper.convertArabic(
    "أبتثجحخدذرزسشصضطظعغفقكلمنهوي ةىئؤإآ لا لأ لإ لآ",
  );
  const missing: string[] = [];
  for (const ch of reshaped) {
    if (ch === " ") continue;
    const codePoint = ch.codePointAt(0);
    assert.ok(codePoint !== undefined);
    // Access fontkit glyph lookup to verify no tofu boxes at render time
    const internal = font as unknown as {
      embedder: { font: { glyphForCodePoint: (cp: number) => { id: number } } };
    };
    const glyph = internal.embedder.font.glyphForCodePoint(codePoint);
    if (!glyph || glyph.id === 0) {
      missing.push(`${ch}(${codePoint.toString(16)})`);
    }
  }
  assert.deepEqual(missing, []);
});

test("shapeCertificateText leaves pure Latin text unchanged", () => {
  assert.equal(containsArabic("Ada Lovelace"), false);
  assert.equal(shapeCertificateText("  Ada Lovelace  "), "Ada Lovelace");
});

test("shapeCertificateText reshapes Arabic and preserves mixed LTR tokens", () => {
  const input = "دورة تطوير الويب Python 101";
  assert.equal(containsArabic(input), true);
  const shaped = shapeCertificateText(input);
  assert.notEqual(shaped, input);
  assert.ok(shaped.includes("Python 101"));
});

test("PdfLibCertificateRendererAdapter renders English certificate PDF", async () => {
  const renderer = new PdfLibCertificateRendererAdapter();
  const output = await renderer.renderPdf({
    certificateNumber: "SX-TEST-0001-0002-0003-0004",
    recipientName: "Ada Lovelace",
    programName: "Foundations of Algorithmic Computing",
    completionDate: new Date("2026-10-01T00:00:00.000Z"),
    issuedAt: new Date("2026-10-02T00:00:00.000Z"),
    templateVersion: "scholarx-v1",
  });

  assert.equal(output.contentType, "application/pdf");
  assert.equal(output.content.subarray(0, 5).toString("ascii"), "%PDF-");
  assert.ok(output.byteSize > 50_000);
  assert.equal(output.checksumSha256.length, 64);
});

test("PdfLibCertificateRendererAdapter renders pure Arabic and mixed Arabic/English PDFs", async () => {
  const renderer = new PdfLibCertificateRendererAdapter();

  const arabicOnly = await renderer.renderPdf({
    certificateNumber: "SX-ARAB-0001-0002-0003-0004",
    recipientName: "محمد أحمد العلي",
    programName: "أساسيات البحث العلمي والمنح الدراسية",
    completionDate: new Date("2026-10-01T00:00:00.000Z"),
    issuedAt: new Date("2026-10-02T00:00:00.000Z"),
    templateVersion: "scholarx-v1",
  });

  const mixed = await renderer.renderPdf({
    certificateNumber: "SX-MIXD-0001-0002-0003-0004",
    recipientName: "سارة محمود Sara Mahmoud",
    programName: "دورة تطوير الويب Next.js & TypeScript (2026) — المسار المتقدم جدا للطلبة",
    completionDate: new Date("2026-10-01T00:00:00.000Z"),
    issuedAt: new Date("2026-10-02T00:00:00.000Z"),
    templateVersion: "scholarx-v1",
  });

  assert.equal(arabicOnly.content.subarray(0, 5).toString("ascii"), "%PDF-");
  assert.ok(arabicOnly.byteSize > 50_000);
  assert.equal(mixed.content.subarray(0, 5).toString("ascii"), "%PDF-");
  assert.ok(mixed.byteSize > 50_000);
});
