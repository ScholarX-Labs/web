import type {
  CertificateRecord,
  ICertificateRepository,
} from "../contracts/certificate.repository";
import type {
  CertificateArtifactRecord,
  ICertificateArtifactRepository,
} from "../contracts/certificate-artifact.repository";
import type { ICertificateEventRepository } from "../contracts/certificate-event.repository";
import type { ICertificateStoragePort } from "../contracts/certificate-storage.port";
import type { ArtifactType } from "@/db/schema/certificates-db.schema";
import { CURRENT_TEMPLATE_VERSION } from "../domain/certificate-template";
import { CertificateError } from "../domain/certificate-errors";
import { DEFAULT_DOWNLOAD_URL_TTL_SECONDS } from "../domain/certificate-policy";

interface ReadyArtifactResolution {
  certificate: CertificateRecord;
  artifact: CertificateArtifactRecord & {
    storageKey: string;
    storageContainer: string;
  };
}

/**
 * CertificateDownloadQueryService — handles PDF download requests.
 *
 * Design:
 * - Validates certificate exists and is not revoked.
 * - Validates PDF artifact is ready.
 * - Routes download URL generation through the artifact's recorded storageProvider.
 * - Records a downloaded event (fire-and-forget).
 */
export class CertificateDownloadQueryService {
  constructor(
    private readonly certificateRepo: ICertificateRepository,
    private readonly artifactRepo: ICertificateArtifactRepository,
    private readonly eventRepo: ICertificateEventRepository,
    private readonly storagePort: ICertificateStoragePort,
  ) {}

  async getDownloadUrl(
    certificateNumber: string,
    options?: { actorId?: string; expiresInSeconds?: number },
  ): Promise<string> {
    const { certificate, artifact } =
      await this.resolveDownloadableArtifact(certificateNumber);

    const downloadUrl = await this.storagePort.getDownloadUrl({
      key: artifact.storageKey,
      container: artifact.storageContainer,
      storageProvider: artifact.storageProvider,
      expiresInSeconds:
        options?.expiresInSeconds ?? DEFAULT_DOWNLOAD_URL_TTL_SECONDS,
      filename: `ScholarX-Certificate-${certificateNumber}.pdf`,
    });

    this.recordDownloadEvent(
      certificate.id,
      certificateNumber,
      artifact.id,
      options?.actorId,
    );

    return downloadUrl;
  }

  async getDownloadFile(
    certificateNumber: string,
    options?: { actorId?: string },
  ): Promise<{ buffer: Buffer; filename: string; contentType: string }> {
    const { certificate, artifact } =
      await this.resolveDownloadableArtifact(certificateNumber);

    const filename = `ScholarX-Certificate-${certificateNumber}.pdf`;
    const signedUrl = await this.storagePort.getDownloadUrl({
      key: artifact.storageKey,
      container: artifact.storageContainer,
      storageProvider: artifact.storageProvider,
      expiresInSeconds: 60,
      filename,
    });

    const fetchRes = await fetch(signedUrl, { cache: "no-store" });
    if (!fetchRes.ok) {
      throw new CertificateError(
        "ARTIFACT_FETCH_FAILED",
        502,
        `Storage fetch failed with status ${fetchRes.status}.`,
        { certificateNumber },
      );
    }

    const buffer = Buffer.from(await fetchRes.arrayBuffer());
    this.recordDownloadEvent(
      certificate.id,
      certificateNumber,
      artifact.id,
      options?.actorId,
    );

    return {
      buffer,
      filename,
      contentType: artifact.contentType ?? "application/pdf",
    };
  }

  private async resolveDownloadableArtifact(
    certificateNumber: string,
  ): Promise<ReadyArtifactResolution> {
    const certificate =
      await this.certificateRepo.findByPublicNumber(certificateNumber);

    if (!certificate) {
      throw new CertificateError(
        "CERTIFICATE_NOT_FOUND",
        404,
        "Certificate not found.",
        { certificateNumber },
      );
    }

    if (certificate.revokedAt) {
      throw new CertificateError(
        "CERTIFICATE_REVOKED",
        403,
        "This certificate has been revoked and cannot be downloaded.",
        { certificateNumber },
      );
    }

    const artifact = await this.artifactRepo.findRequiredArtifact({
      certificateId: certificate.id,
      artifactType: "pdf" as ArtifactType,
      templateVersion: CURRENT_TEMPLATE_VERSION,
    });

    if (
      !artifact ||
      artifact.status !== "ready" ||
      !artifact.storageKey ||
      !artifact.storageContainer
    ) {
      throw new CertificateError(
        "ARTIFACT_NOT_READY",
        409,
        "The PDF certificate is not yet ready for download.",
        {
          certificateNumber,
          artifactStatus: artifact?.status ?? "not_found",
        },
      );
    }

    return {
      certificate,
      artifact: artifact as CertificateArtifactRecord & {
        storageKey: string;
        storageContainer: string;
      },
    };
  }

  private recordDownloadEvent(
    certificateId: string,
    certificateNumber: string,
    artifactId: string,
    actorId?: string,
  ): void {
    this.eventRepo
      .append({
        certificateId,
        eventType: "certificate.downloaded",
        actorId,
        metadata: { certificateNumber, artifactId },
      })
      .catch(() => {
        // Non-critical
      });
  }
}
