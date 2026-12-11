import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import type { ICertificateRendererPort } from "../../contracts/certificate-renderer.port";
import type {
  CertificateArtifactOutput,
  CertificateRenderData,
} from "../../domain/certificate-template";
import { containsArabic, shapeCertificateText } from "./bidi-text";

const A4_LANDSCAPE_WIDTH_PT = 841.89;
const A4_LANDSCAPE_HEIGHT_PT = 595.28;
const HORIZONTAL_MARGIN_RATIO = 0.14;
const MAX_TEXT_WIDTH_PT =
  A4_LANDSCAPE_WIDTH_PT * (1 - 2 * HORIZONTAL_MARGIN_RATIO);

const TEMPLATE_PNG_PATH = join(
  process.cwd(),
  "public",
  "certificate-template.png",
);
const SERIF_FONT_PATH = join(
  process.cwd(),
  "public",
  "fonts",
  "certificates",
  "NotoSerif-Bold.ttf",
);
const SANS_FONT_PATH = join(
  process.cwd(),
  "public",
  "fonts",
  "certificates",
  "NotoSans-SemiBold.ttf",
);
const ARABIC_FONT_PATH = join(
  process.cwd(),
  "public",
  "fonts",
  "certificates",
  "Amiri-Bold.ttf",
);

interface CachedAssets {
  templatePng: Buffer;
  serifFont: Buffer;
  sansFont: Buffer;
  arabicFont: Buffer;
}

interface CenteredFieldOptions {
  rawText: string;
  topRatio: number;
  baseFontSize: number;
  minFontSize: number;
  color: ReturnType<typeof rgb>;
  latinFont: PDFFont;
  arabicFont: PDFFont | null;
}

function fitFontSize(
  text: string,
  font: PDFFont,
  baseSize: number,
  minSize: number,
  maxWidth: number,
): number {
  let size = baseSize;
  while (size > minSize && font.widthOfTextAtSize(text, size) > maxWidth) {
    size -= 1;
  }
  return Math.max(size, minSize);
}

function formatCertificateDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function drawCenteredField(page: PDFPage, options: CenteredFieldOptions): void {
  const isArabic = containsArabic(options.rawText);
  const text = shapeCertificateText(options.rawText);
  if (!text) return;

  const font =
    isArabic && options.arabicFont ? options.arabicFont : options.latinFont;
  const fontSize = fitFontSize(
    text,
    font,
    options.baseFontSize,
    options.minFontSize,
    MAX_TEXT_WIDTH_PT,
  );
  const textWidth = font.widthOfTextAtSize(text, fontSize);
  const x = Math.max(
    A4_LANDSCAPE_WIDTH_PT * HORIZONTAL_MARGIN_RATIO,
    (A4_LANDSCAPE_WIDTH_PT - textWidth) / 2,
  );
  const y =
    A4_LANDSCAPE_HEIGHT_PT * (1 - options.topRatio) - fontSize * 0.85;

  page.drawText(text, {
    x,
    y,
    size: fontSize,
    font,
    color: options.color,
  });
}

/**
 * PdfLibCertificateRendererAdapter
 *
 * Pure-Node PDF generator using pdf-lib + fontkit + Arabic shaping/BiDi.
 * Replaces headless Chromium so certificate generation runs in ~50-150 ms
 * inside standard Vercel Functions without native browser binaries.
 */
export class PdfLibCertificateRendererAdapter
  implements ICertificateRendererPort
{
  private assets: CachedAssets | null = null;

  private getAssets(): CachedAssets {
    if (!this.assets) {
      this.assets = {
        templatePng: readFileSync(TEMPLATE_PNG_PATH),
        serifFont: readFileSync(SERIF_FONT_PATH),
        sansFont: readFileSync(SANS_FONT_PATH),
        arabicFont: readFileSync(ARABIC_FONT_PATH),
      };
    }
    return this.assets;
  }

  async renderPdf(
    data: CertificateRenderData,
  ): Promise<CertificateArtifactOutput> {
    const assets = this.getAssets();
    const pdfDoc = await PDFDocument.create();
    pdfDoc.registerFontkit(fontkit);

    pdfDoc.setTitle(`ScholarX Certificate - ${data.certificateNumber}`);
    pdfDoc.setAuthor("ScholarX");
    pdfDoc.setSubject(data.programName);

    const [templateImage, serifFont, sansFont] = await Promise.all([
      pdfDoc.embedPng(assets.templatePng),
      pdfDoc.embedFont(assets.serifFont),
      pdfDoc.embedFont(assets.sansFont),
    ]);

    const needsArabic =
      containsArabic(data.recipientName) || containsArabic(data.programName);
    const arabicFont = needsArabic
      ? await pdfDoc.embedFont(assets.arabicFont)
      : null;

    const page = pdfDoc.addPage([
      A4_LANDSCAPE_WIDTH_PT,
      A4_LANDSCAPE_HEIGHT_PT,
    ]);

    page.drawImage(templateImage, {
      x: 0,
      y: 0,
      width: A4_LANDSCAPE_WIDTH_PT,
      height: A4_LANDSCAPE_HEIGHT_PT,
    });

    drawCenteredField(page, {
      rawText: data.recipientName,
      topRatio: 0.44,
      baseFontSize: 36,
      minFontSize: 16,
      color: rgb(16 / 255, 24 / 255, 39 / 255),
      latinFont: serifFont,
      arabicFont,
    });

    drawCenteredField(page, {
      rawText: data.programName,
      topRatio: 0.582,
      baseFontSize: 19,
      minFontSize: 11,
      color: rgb(31 / 255, 41 / 255, 55 / 255),
      latinFont: sansFont,
      arabicFont,
    });

    drawCenteredField(page, {
      rawText: data.certificateNumber,
      topRatio: 0.855,
      baseFontSize: 9,
      minFontSize: 8,
      color: rgb(90 / 255, 92 / 255, 107 / 255),
      latinFont: sansFont,
      arabicFont: null,
    });

    const completedLine = `Completed ${formatCertificateDate(data.completionDate)} · Issued ${formatCertificateDate(data.issuedAt)}`;
    drawCenteredField(page, {
      rawText: completedLine,
      topRatio: 0.885,
      baseFontSize: 9.5,
      minFontSize: 8,
      color: rgb(90 / 255, 92 / 255, 107 / 255),
      latinFont: sansFont,
      arabicFont: null,
    });

    const pdfBytes = await pdfDoc.save();
    const content = Buffer.from(pdfBytes);
    const checksumSha256 = createHash("sha256").update(content).digest("hex");

    return {
      content,
      contentType: "application/pdf",
      byteSize: content.length,
      checksumSha256,
    };
  }
}
