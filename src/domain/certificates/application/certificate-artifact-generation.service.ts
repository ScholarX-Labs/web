import type {
  CertificateRecord,
  ICertificateRepository,
} from "../contracts/certificate.repository";
import type {
  CertificateArtifactRecord,
  ICertificateArtifactRepository,
} from "../contracts/certificate-artifact.repository";
import type { ICertificateEventRepository } from "../contracts/certificate-event.repository";
import type { ICertificateRendererPort } from "../contracts/certificate-renderer.port";
import type { ICertificateStoragePort } from "../contracts/certificate-storage.port";
import type { CertificateArtifactJobMessage } from "../contracts/certificate-queue.port";
import { buildArtifactStorageKey } from "../contracts/certificate-storage.port";
import { CertificateError } from "../domain/certificate-errors";
import type {
  CertificateArtifactOutput,
  CertificateTemplateVersion,
} from "../domain/certificate-template";
import { CURRENT_TEMPLATE_VERSION } from "../domain/certificate-template";
import {
  ARTIFACT_STORAGE_CONTAINER,
  MAX_GENERATION_ATTEMPTS,
  STALE_GENERATING_MS,
  computeNextAttemptAt,
} from "../domain/certificate-policy";
import { invalidatePublicCertificateCache } from "./certificate-cache";

export { ARTIFACT_STORAGE_CONTAINER };

/**
 * CertificateArtifactGenerationService
 *
 * Atomically claims an artifact row, renders the PDF, uploads to object storage,
 * and transitions state to ready/failed with exponential backoff.
 */
export class CertificateArtifactGenerationService {
  constructor(
    private readonly certificateRepo: ICertificateRepository,
    private readonly artifactRepo: ICertificateArtifactRepository,
    private readonly eventRepo: ICertificateEventRepository,
    private readonly renderer: ICertificateRendererPort,
    private readonly storage: ICertificateStoragePort,
  ) {}

  async processJob(message: CertificateArtifactJobMessage): Promise<void> {
    const startedAt = Date.now();
    const claimed = await this.artifactRepo.markGenerating({
      artifactId: message.artifactId,
    });

    if (!claimed) {
      await this.handleUnclaimedArtifact(message);
      return;
    }

    const certificate = await this.loadRenderableCertificate(
      message.certificateNumber,
      message.artifactId,
    );
    if (!certificate) return;

    await this.recordGenerationStarted(certificate, message);

    try {
      const { storageKey, renderOutput } = await this.renderAndUpload(
        certificate,
        message,
      );
      await this.recordGenerationSuccess(
        certificate,
        message,
        storageKey,
        renderOutput,
        Date.now() - startedAt,
      );
    } catch (error) {
      await this.recordGenerationFailure(
        certificate,
        message,
        claimed.attempts ?? 0,
        Date.now() - startedAt,
        error,
      );
    }
  }

  /**
   * Self-healing on-demand generation for download requests whose background
   * `after()` task has not finished or encountered a stale lock.
   */
  async ensureArtifactReadyByNumber(certificateNumber: string): Promise<boolean> {
    const certificate =
      await this.certificateRepo.findByPublicNumber(certificateNumber);
    if (!certificate || certificate.revokedAt) {
      return false;
    }

    const artifact = await this.artifactRepo.findRequiredArtifact({
      certificateId: certificate.id,
      artifactType: "pdf",
      templateVersion: CURRENT_TEMPLATE_VERSION,
    });
    if (!artifact) {
      return false;
    }
    if (artifact.status === "ready") {
      return true;
    }

    if (artifact.status === "generating") {
      const updatedMs = new Date(artifact.updatedAt).getTime();
      const isStale =
        Number.isFinite(updatedMs) &&
        Date.now() - updatedMs >= STALE_GENERATING_MS;
      if (isStale) {
        await this.artifactRepo.markPendingForRegeneration({
          artifactId: artifact.id,
          reasonCode: "STALE_GENERATING_DOWNLOAD_REPAIR",
          reasonMessage: "Stale generating artifact reset during download.",
        });
      }
    } else if (
      artifact.status === "failed" &&
      artifact.attempts < MAX_GENERATION_ATTEMPTS
    ) {
      await this.artifactRepo.markPendingForRegeneration({
        artifactId: artifact.id,
        reasonCode: "FAILED_DOWNLOAD_REPAIR",
        reasonMessage: "Failed artifact retried on download.",
      });
    }

    await this.processJob({
      schemaVersion: 1,
      artifactId: artifact.id,
      certificateId: certificate.id,
      certificateNumber: certificate.certificateNumber,
      artifactType: artifact.artifactType,
      templateVersion: artifact.templateVersion,
      requestedAt: new Date().toISOString(),
    });

    const refreshed = await this.artifactRepo.findById(artifact.id);
    return refreshed?.status === "ready";
  }

  private async handleUnclaimedArtifact(
    message: CertificateArtifactJobMessage,
  ): Promise<void> {
    const existing = await this.artifactRepo.findById(message.artifactId);

    if (!existing) {
      throw new CertificateError(
        "ARTIFACT_NOT_FOUND",
        404,
        `Artifact ${message.artifactId} not found in database.`,
        {
          artifactId: message.artifactId,
          certificateNumber: message.certificateNumber,
        },
      );
    }

    if (existing.status === "ready") {
      console.info(
        "[CertificateArtifactGenerationService] Artifact already ready — skipping",
        { artifactId: message.artifactId },
      );
      return;
    }

    if (existing.status === "generating") {
      const recovered = await this.tryRecoverFromStorage(existing, message);
      if (!recovered) {
        console.warn(
          "[CertificateArtifactGenerationService] Artifact already claimed by another worker (generating) — skipping",
          { artifactId: message.artifactId, updatedAt: existing.updatedAt },
        );
      }
      return;
    }

    if (existing.status === "failed" && existing.nextAttemptAt) {
      console.info(
        "[CertificateArtifactGenerationService] Artifact claim skipped — backoff not elapsed",
        {
          artifactId: message.artifactId,
          nextAttemptAt: existing.nextAttemptAt,
        },
      );
      return;
    }

    console.warn(
      "[CertificateArtifactGenerationService] Artifact claim failed — unexpected state",
      { artifactId: message.artifactId, status: existing.status },
    );
  }

  private async tryRecoverFromStorage(
    existing: CertificateArtifactRecord,
    message: CertificateArtifactJobMessage,
  ): Promise<boolean> {
    const storageKey = buildArtifactStorageKey(
      message.certificateNumber,
      message.templateVersion,
      message.artifactType,
    );
    const metadata = await this.storage.getMetadata(
      storageKey,
      ARTIFACT_STORAGE_CONTAINER,
      existing.storageProvider,
    );

    if (!metadata || metadata.byteSize <= 0) {
      return false;
    }

    console.info(
      "[CertificateArtifactGenerationService] Artifact found in storage despite 'generating' status. Repairing inline.",
      { artifactId: message.artifactId },
    );

    await this.artifactRepo.markReady({
      artifactId: message.artifactId,
      storageProvider: existing.storageProvider,
      storageContainer: ARTIFACT_STORAGE_CONTAINER,
      storageKey,
      contentType: metadata.contentType,
      byteSize: metadata.byteSize,
      checksumSha256: "recovered-no-hash",
      generatedAt: new Date(),
    });

    await invalidatePublicCertificateCache(message.certificateNumber);
    return true;
  }

  private async loadRenderableCertificate(
    certificateNumber: string,
    artifactId: string,
  ): Promise<CertificateRecord | null> {
    const certificate =
      await this.certificateRepo.findByPublicNumber(certificateNumber);

    if (!certificate) {
      await this.failArtifact(
        artifactId,
        "CERTIFICATE_NOT_FOUND",
        "Certificate not found",
      );
      await invalidatePublicCertificateCache(certificateNumber);
      return null;
    }

    if (certificate.revokedAt) {
      await this.failArtifact(
        artifactId,
        "CERTIFICATE_REVOKED",
        "Certificate is revoked; artifact generation skipped",
      );
      await invalidatePublicCertificateCache(certificate.certificateNumber);
      return null;
    }

    return certificate;
  }

  private async recordGenerationStarted(
    certificate: CertificateRecord,
    message: CertificateArtifactJobMessage,
  ): Promise<void> {
    await this.eventRepo.append({
      certificateId: certificate.id,
      eventType: "certificate.artifact_generation_started",
      metadata: {
        artifactId: message.artifactId,
        artifactType: message.artifactType,
        templateVersion: message.templateVersion,
      },
    });
    await invalidatePublicCertificateCache(certificate.certificateNumber);
  }

  private async renderAndUpload(
    certificate: CertificateRecord,
    message: CertificateArtifactJobMessage,
  ): Promise<{ storageKey: string; renderOutput: CertificateArtifactOutput }> {
    const renderOutput = await this.renderer.renderPdf({
      certificateNumber: certificate.certificateNumber,
      recipientName: certificate.recipientName,
      programName: certificate.programName,
      completionDate: new Date(certificate.completionDate),
      issuedAt: new Date(certificate.issuedAt),
      templateVersion: message.templateVersion as CertificateTemplateVersion,
    });

    const storageKey = buildArtifactStorageKey(
      certificate.certificateNumber,
      message.templateVersion,
      message.artifactType,
    );

    await this.storage.upload({
      key: storageKey,
      container: ARTIFACT_STORAGE_CONTAINER,
      content: renderOutput.content,
      contentType: renderOutput.contentType,
    });

    return { storageKey, renderOutput };
  }

  private async recordGenerationSuccess(
    certificate: CertificateRecord,
    message: CertificateArtifactJobMessage,
    storageKey: string,
    renderOutput: CertificateArtifactOutput,
    durationMs: number,
  ): Promise<void> {
    await this.artifactRepo.markReady({
      artifactId: message.artifactId,
      storageProvider: this.storage.primaryProvider,
      storageContainer: ARTIFACT_STORAGE_CONTAINER,
      storageKey,
      contentType: renderOutput.contentType,
      byteSize: renderOutput.byteSize,
      checksumSha256: renderOutput.checksumSha256,
      generatedAt: new Date(),
    });

    await this.eventRepo.append({
      certificateId: certificate.id,
      eventType: "certificate.artifact_ready",
      metadata: {
        artifactId: message.artifactId,
        durationMs,
        storageKey,
        byteSize: renderOutput.byteSize,
      },
    });
    await invalidatePublicCertificateCache(certificate.certificateNumber);

    console.info("[CertificateArtifactGenerationService] Artifact ready", {
      artifactId: message.artifactId,
      durationMs,
    });
  }

  private async recordGenerationFailure(
    certificate: CertificateRecord,
    message: CertificateArtifactJobMessage,
    attempts: number,
    durationMs: number,
    error: unknown,
  ): Promise<never> {
    const errMsg = error instanceof Error ? error.message : String(error);
    const nextAttemptAt = computeNextAttemptAt(attempts);

    await this.failArtifact(
      message.artifactId,
      "RENDER_FAILED",
      errMsg,
      nextAttemptAt,
    );

    await this.eventRepo.append({
      certificateId: certificate.id,
      eventType: "certificate.artifact_failed",
      metadata: {
        artifactId: message.artifactId,
        error: errMsg,
        durationMs,
        attempts: attempts + 1,
      },
    });
    await invalidatePublicCertificateCache(certificate.certificateNumber);

    throw new CertificateError(
      "RENDER_FAILED",
      500,
      `Artifact generation failed: ${errMsg}`,
      { artifactId: message.artifactId },
    );
  }

  private async failArtifact(
    artifactId: string,
    errorCode: string,
    errorMessage: string,
    nextAttemptAt?: Date,
  ): Promise<void> {
    try {
      await this.artifactRepo.markFailed({
        artifactId,
        errorCode,
        errorMessage,
        nextAttemptAt,
      });
    } catch {
      // Best-effort — preserve original error
    }
  }
}
