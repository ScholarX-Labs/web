import { type NextRequest, NextResponse } from "next/server";
import { createCertificateDomain } from "@/domain/certificates/factory/certificate-services.factory";
import { isCertificateError } from "@/domain/certificates/domain/certificate-errors";
import { ensureCertificateArtifactReady } from "@/lib/certificates/certificate-generation-runner";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ certificateNumber: string }>;
}

function certificateErrorResponse(error: unknown): NextResponse {
  if (!isCertificateError(error)) {
    return NextResponse.json(
      { error: "INTERNAL_SERVER_ERROR", message: "Internal server error" },
      { status: 500 },
    );
  }

  const payload =
    error.code === "ARTIFACT_NOT_READY"
      ? { error: error.code, message: error.message, details: error.details }
      : { error: error.code, message: error.message };

  return NextResponse.json(payload, { status: error.statusCode });
}

async function resolveDownloadUrlWithSelfHeal(
  certificateNumber: string,
): Promise<string> {
  const certDomain = createCertificateDomain();
  try {
    return await certDomain.downloadQuery.getDownloadUrl(certificateNumber);
  } catch (error) {
    if (!isCertificateError(error) || error.code !== "ARTIFACT_NOT_READY") {
      throw error;
    }

    const ready = await ensureCertificateArtifactReady(certificateNumber);
    if (!ready) {
      throw error;
    }

    return certDomain.downloadQuery.getDownloadUrl(certificateNumber);
  }
}

/**
 * GET /certificates/:certificateNumber/download
 *
 * Public PDF download route.
 * Validates readiness (self-healing pending/failed artifacts inline in ~100 ms
 * if needed) and issues a 307 redirect to object storage so PDF bytes never
 * buffer through Vercel Function memory or hit the 4.5 MB payload cap.
 */
export async function GET(
  _request: NextRequest,
  context: RouteContext,
): Promise<NextResponse | Response> {
  try {
    const { certificateNumber } = await context.params;
    const downloadUrl = await resolveDownloadUrlWithSelfHeal(certificateNumber);

    if (/^https?:\/\//i.test(downloadUrl)) {
      return NextResponse.redirect(downloadUrl, {
        status: 307,
        headers: {
          "Cache-Control": "private, no-store",
        },
      });
    }

    // Local development memory-adapter fallback (no external URL)
    const certDomain = createCertificateDomain();
    const { buffer, filename, contentType } =
      await certDomain.downloadQuery.getDownloadFile(certificateNumber);

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": buffer.length.toString(),
        "Cache-Control": "private, no-transform, max-age=300",
      },
    });
  } catch (error) {
    if (!isCertificateError(error)) {
      console.error("[GET /certificates/download] Unhandled error:", error);
    }
    return certificateErrorResponse(error);
  }
}
