import { randomUUID } from "node:crypto";
import type { StorageProvider } from "@/db/schema/certificates-db.schema";
import type {
  CertificateRecord,
  ICertificateRepository,
} from "../contracts/certificate.repository";
import type {
  CertificateArtifactRecord,
  ICertificateArtifactRepository,
} from "../contracts/certificate-artifact.repository";
import type { ICertificateEventRepository } from "../contracts/certificate-event.repository";
import type { ICertificateQueueRepository } from "../contracts/certificate-queue.repository";
import type {
  CertificateEligibilitySnapshot,
  CompletionSource,
} from "../domain/certificate-source";
import { generateCertificateNumber } from "../domain/certificate-number";
import { CURRENT_TEMPLATE_VERSION } from "../domain/certificate-template";
import { CertificateError } from "../domain/certificate-errors";
import {
  MAX_GENERATION_ATTEMPTS,
  MIN_VALID_PDF_BYTES,
  STALE_GENERATING_MS,
  STALE_PENDING_MS,
} from "../domain/certificate-policy";
import { invalidatePublicCertificateCache } from "./certificate-cache";

export interface IssueCourseCertificateInput {
  userId: string;
  courseId: string;
  courseProgressId: string;
  completedAt: Date;
  recipientName: string;
  recipientEmail?: string;
  courseTitle: string;
  completionSource: CompletionSource;
  ruleVersion?: string;
}

export interface IssueCertificateResult {
  certificate: CertificateRecord;
  artifact: CertificateArtifactRecord;
  alreadyIssued: boolean;
  artifactStatus: string;
}

export interface CertificateIssueRepos {
  certificateRepo: ICertificateRepository;
  artifactRepo: ICertificateArtifactRepository;
  eventRepo: ICertificateEventRepository;
  queueRepo: ICertificateQueueRepository;
}

export type CertificateTransactionRunner = <T>(
  fn: (repos: CertificateIssueRepos) => Promise<T>,
) => Promise<T>;

export interface CertificateIssueServiceOptions {
  runInTransaction?: CertificateTransactionRunner;
  legacyOutboxEnabled?: boolean;
  defaultStorageProvider?: StorageProvider;
}

/**
 * CertificateIssueService — the single write entry-point for certificate issuance.
 *
 * Design: idempotent command pattern inside a database transaction.
 * - Looks up existing certificate by (userId, source_type, source_id).
 * - If found, ensures the required PDF artifact exists and repairs stale rows.
 * - If not found, atomically creates certificate, pending artifact, and audit event.
 */
export class CertificateIssueService {
  private readonly runInTransaction: CertificateTransactionRunner;
  private readonly legacyOutboxEnabled: boolean;
  private readonly defaultStorageProvider: StorageProvider;

  constructor(
    private readonly certificateRepo: ICertificateRepository,
    private readonly artifactRepo: ICertificateArtifactRepository,
    private readonly eventRepo: ICertificateEventRepository,
    private readonly queueRepo: ICertificateQueueRepository,
    options: CertificateIssueServiceOptions = {},
  ) {
    this.runInTransaction =
      options.runInTransaction ??
      ((fn) =>
        fn({
          certificateRepo: this.certificateRepo,
          artifactRepo: this.artifactRepo,
          eventRepo: this.eventRepo,
          queueRepo: this.queueRepo,
        }));
    this.legacyOutboxEnabled = options.legacyOutboxEnabled ?? false;
    this.defaultStorageProvider =
      options.defaultStorageProvider ?? "vercel_blob";
  }

  async issueForCourseCompletion(
    input: IssueCourseCertificateInput,
  ): Promise<IssueCertificateResult> {
    const sourceKey = {
      userId: input.userId,
      sourceType: "course_completion" as const,
      sourceId: input.courseProgressId,
    };

    const existing = await this.certificateRepo.findBySource(sourceKey);
    if (existing) {
      const artifact = await this.ensureArtifactExists(existing);
      await invalidatePublicCertificateCache(existing.certificateNumber);
      return {
        certificate: existing,
        artifact,
        alreadyIssued: true,
        artifactStatus: artifact.status,
      };
    }

    const snapshot: CertificateEligibilitySnapshot = {
      sourceType: "course_completion",
      sourceId: input.courseProgressId,
      userId: input.userId,
      courseId: input.courseId,
      recipientName: input.recipientName,
      recipientEmail: input.recipientEmail,
      programName: input.courseTitle,
      completedAt: input.completedAt,
      completionSource: input.completionSource,
      ruleVersion: input.ruleVersion ?? "course_completion_v1",
    };

    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      try {
        const certificateNumber = generateCertificateNumber();
        return await this.createCertificateWithArtifact(
          certificateNumber,
          snapshot,
          input,
        );
      } catch (error) {
        const isUniqueViolation =
          (error as { code?: string })?.code === "23505" &&
          (error as { constraint?: string })?.constraint?.includes(
            "certificate_number",
          );

        if (!isUniqueViolation || attempt >= MAX_GENERATION_ATTEMPTS - 1) {
          const raceWinner = await this.certificateRepo.findBySource(sourceKey);
          if (raceWinner) {
            const artifact = await this.ensureArtifactExists(raceWinner);
            return {
              certificate: raceWinner,
              artifact,
              alreadyIssued: true,
              artifactStatus: artifact.status,
            };
          }
          throw error;
        }
      }
    }

    throw new CertificateError(
      "CERTIFICATE_ISSUE_FAILED",
      500,
      "Certificate could not be issued after retry attempts.",
    );
  }

  private async createCertificateWithArtifact(
    certificateNumber: string,
    snapshot: CertificateEligibilitySnapshot,
    input: IssueCourseCertificateInput,
  ): Promise<IssueCertificateResult> {
    const { certificate, artifact } = await this.runInTransaction(
      async (repos) => {
        const createdCert = await repos.certificateRepo.createIssued({
          certificateNumber,
          userId: snapshot.userId,
          recipientName: snapshot.recipientName,
          recipientEmail: snapshot.recipientEmail,
          sourceType: snapshot.sourceType,
          sourceId: snapshot.sourceId,
          courseId: snapshot.courseId,
          courseProgressId: input.courseProgressId,
          programName: snapshot.programName,
          completionDate: snapshot.completedAt,
          ruleVersion: snapshot.ruleVersion,
          completionSource: snapshot.completionSource,
          metadata: {
            courseId: input.courseId,
            certificateTemplateVersion: CURRENT_TEMPLATE_VERSION,
          },
        });

        const createdArtifact = await repos.artifactRepo.createPending({
          certificateId: createdCert.id,
          artifactType: "pdf",
          templateVersion: CURRENT_TEMPLATE_VERSION,
          storageProvider: this.defaultStorageProvider,
        });

        await repos.eventRepo.append({
          certificateId: createdCert.id,
          eventType: "certificate.issued",
          actorId: snapshot.userId,
          metadata: {
            sourceType: snapshot.sourceType,
            sourceId: snapshot.sourceId,
            ruleVersion: snapshot.ruleVersion,
            templateVersion: CURRENT_TEMPLATE_VERSION,
          },
        });

        await this.recordGenerationRequested(
          repos,
          createdCert.id,
          createdArtifact.id,
          `${createdArtifact.id}:pdf:${CURRENT_TEMPLATE_VERSION}`,
        );

        return { certificate: createdCert, artifact: createdArtifact };
      },
    );

    await invalidatePublicCertificateCache(certificate.certificateNumber);

    return {
      certificate,
      artifact,
      alreadyIssued: false,
      artifactStatus: artifact.status,
    };
  }

  private async ensureArtifactExists(
    certificate: CertificateRecord,
  ): Promise<CertificateArtifactRecord> {
    const existing = await this.artifactRepo.findRequiredArtifact({
      certificateId: certificate.id,
      artifactType: "pdf",
      templateVersion: CURRENT_TEMPLATE_VERSION,
    });

    if (existing) {
      if (!this.shouldRequeueArtifact(existing)) {
        return existing;
      }

      return this.runInTransaction(async (repos) => {
        const repaired = await repos.artifactRepo.markPendingForRegeneration({
          artifactId: existing.id,
          reasonCode: this.getRepairReasonCode(existing),
          reasonMessage:
            "Artifact was repaired by issuance guard and queued for generation.",
        });
        const artifact = repaired ?? existing;
        const messageId = `${artifact.id}:pdf:${CURRENT_TEMPLATE_VERSION}:repair-${Date.now()}-${randomUUID()}`;
        await this.recordGenerationRequested(
          repos,
          certificate.id,
          artifact.id,
          messageId,
        );
        return artifact;
      });
    }

    return this.runInTransaction(async (repos) => {
      const artifact = await repos.artifactRepo.createPending({
        certificateId: certificate.id,
        artifactType: "pdf",
        templateVersion: CURRENT_TEMPLATE_VERSION,
        storageProvider: this.defaultStorageProvider,
      });
      await this.recordGenerationRequested(
        repos,
        certificate.id,
        artifact.id,
        `${artifact.id}:pdf:${CURRENT_TEMPLATE_VERSION}`,
      );
      return artifact;
    });
  }

  private async recordGenerationRequested(
    repos: CertificateIssueRepos,
    certificateId: string,
    artifactId: string,
    messageId: string,
  ): Promise<void> {
    if (this.legacyOutboxEnabled) {
      await repos.queueRepo.createOutboxRow({
        artifactId,
        certificateId,
        messageId,
      });
    }

    await repos.eventRepo.append({
      certificateId,
      eventType: "certificate.artifact_generation_requested",
      metadata: { artifactId, messageId },
    });
  }

  private shouldRequeueArtifact(artifact: CertificateArtifactRecord): boolean {
    const updatedAt = new Date(artifact.updatedAt).getTime();
    const ageMs = Number.isFinite(updatedAt) ? Date.now() - updatedAt : 0;
    const nextAttemptAt = artifact.nextAttemptAt
      ? new Date(artifact.nextAttemptAt).getTime()
      : null;

    if (
      artifact.status === "ready" &&
      artifact.contentType === "application/pdf" &&
      artifact.byteSize !== null &&
      artifact.byteSize < MIN_VALID_PDF_BYTES
    ) {
      return true;
    }

    if (artifact.status === "pending" && ageMs >= STALE_PENDING_MS) {
      return true;
    }

    if (artifact.status === "generating" && ageMs >= STALE_GENERATING_MS) {
      return true;
    }

    if (
      artifact.status === "failed" &&
      artifact.attempts < MAX_GENERATION_ATTEMPTS &&
      (nextAttemptAt === null || nextAttemptAt <= Date.now())
    ) {
      return true;
    }

    return false;
  }

  private getRepairReasonCode(artifact: CertificateArtifactRecord): string {
    if (artifact.status === "ready") return "INVALID_READY_PDF_REPAIR";
    if (artifact.status === "generating") return "STALE_GENERATING_REPAIR";
    if (artifact.status === "failed") return "FAILED_ARTIFACT_REPAIR";
    return "STALE_PENDING_REPAIR";
  }
}
