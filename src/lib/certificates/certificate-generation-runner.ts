import "server-only";

import { after } from "next/server";
import type { IssueCertificateResult } from "@/domain/certificates/application/certificate-issue.service";
import type { CertificateArtifactJobMessage } from "@/domain/certificates/contracts/certificate-queue.port";
import { createCertificateDomain } from "@/domain/certificates/factory/certificate-services.factory";

function buildJobMessage(
  result: IssueCertificateResult,
): CertificateArtifactJobMessage {
  return {
    schemaVersion: 1,
    artifactId: result.artifact.id,
    certificateId: result.certificate.id,
    certificateNumber: result.certificate.certificateNumber,
    artifactType: result.artifact.artifactType,
    templateVersion: result.artifact.templateVersion,
    requestedAt: new Date().toISOString(),
  };
}

async function runGenerationJob(
  message: CertificateArtifactJobMessage,
): Promise<void> {
  try {
    const { generationService } = createCertificateDomain();
    await generationService.processJob(message);
  } catch (error) {
    console.error("[CertificateGenerationRunner] Background generation failed", {
      certificateNumber: message.certificateNumber,
      artifactId: message.artifactId,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

/**
 * Schedules PDF artifact generation in Next.js `after()` so the HTTP response
 * returns immediately while Fluid Compute finishes rendering (~100 ms) and
 * uploading to Vercel Blob in the background.
 */
export function scheduleCertificateGeneration(
  result: IssueCertificateResult,
): void {
  if (result.artifact.status === "ready") {
    return;
  }

  const jobMessage = buildJobMessage(result);

  try {
    after(async () => {
      await runGenerationJob(jobMessage);
    });
  } catch {
    // Outside a Next.js request scope (e.g. CLI scripts or unit tests)
    void runGenerationJob(jobMessage);
  }
}

/**
 * Synchronous self-healing fallback used by the download route when a learner
 * clicks Download before background generation finished.
 */
export async function ensureCertificateArtifactReady(
  certificateNumber: string,
): Promise<boolean> {
  const { generationService } = createCertificateDomain();
  return generationService.ensureArtifactReadyByNumber(certificateNumber);
}
