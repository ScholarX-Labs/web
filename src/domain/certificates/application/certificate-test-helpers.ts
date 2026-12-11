import { randomUUID } from "node:crypto";
import type {
  CertificateRecord,
  CertificateSourceKey,
  CreateCertificateInput,
  ICertificateRepository,
  RevokeCertificateInput,
} from "../contracts/certificate.repository";
import type {
  ArtifactKey,
  CertificateArtifactRecord,
  CreateArtifactInput,
  ICertificateArtifactRepository,
  MarkFailedInput,
  MarkGeneratingInput,
  MarkPendingForRegenerationInput,
  MarkReadyInput,
} from "../contracts/certificate-artifact.repository";
import type {
  AppendEventInput,
  CertificateEventRecord,
  ICertificateEventRepository,
} from "../contracts/certificate-event.repository";
import type {
  CertificateQueueOutboxRecord,
  CreateOutboxRowInput,
  ICertificateQueueRepository,
  MarkOutboxPublishedInput,
  UnpublishedOutboxRow,
} from "../contracts/certificate-queue.repository";

export class InMemoryCertificateRepository implements ICertificateRepository {
  readonly rows = new Map<string, CertificateRecord>();
  forcedDuplicateNumberAttempts = 0;

  async findByPublicNumber(
    certificateNumber: string,
  ): Promise<CertificateRecord | null> {
    for (const row of this.rows.values()) {
      if (row.certificateNumber === certificateNumber) return { ...row };
    }
    return null;
  }

  async findBySource(
    key: CertificateSourceKey,
  ): Promise<CertificateRecord | null> {
    for (const row of this.rows.values()) {
      if (
        row.userId === key.userId &&
        row.sourceType === key.sourceType &&
        row.sourceId === key.sourceId &&
        row.revokedAt === null
      ) {
        return { ...row };
      }
    }
    return null;
  }

  async findByUserId(userId: string): Promise<CertificateRecord[]> {
    return Array.from(this.rows.values())
      .filter((row) => row.userId === userId && row.isPublic && !row.revokedAt)
      .map((row) => ({ ...row }));
  }

  async createIssued(input: CreateCertificateInput): Promise<CertificateRecord> {
    if (this.forcedDuplicateNumberAttempts > 0) {
      this.forcedDuplicateNumberAttempts -= 1;
      throw Object.assign(new Error("duplicate certificate_number"), {
        code: "23505",
        constraint: "certs_certificate_number_uq",
      });
    }

    const now = new Date().toISOString();
    const record: CertificateRecord = {
      id: randomUUID(),
      certificateNumber: input.certificateNumber,
      shortId: null,
      userId: input.userId,
      recipientName: input.recipientName,
      recipientEmail: input.recipientEmail ?? null,
      sourceType: input.sourceType,
      sourceId: input.sourceId,
      courseId: input.courseId ?? null,
      courseProgressId: input.courseProgressId ?? null,
      programName: input.programName,
      completionDate: input.completionDate.toISOString(),
      status: "issued",
      issuedAt: now,
      claimedAt: null,
      revokedAt: null,
      revokedReason: null,
      isPublic: true,
      metadata: input.metadata ?? {},
      ruleVersion: input.ruleVersion,
      completionSource: input.completionSource,
    };

    this.rows.set(record.id, record);
    return { ...record };
  }

  async markRevoked(input: RevokeCertificateInput): Promise<CertificateRecord> {
    const existing = this.rows.get(input.certificateId);
    if (!existing) {
      throw new Error(`Certificate ${input.certificateId} not found`);
    }
    const updated: CertificateRecord = {
      ...existing,
      status: "revoked",
      revokedAt: new Date().toISOString(),
      revokedReason: input.reason ?? null,
    };
    this.rows.set(existing.id, updated);
    return { ...updated };
  }
}

export class InMemoryCertificateArtifactRepository
  implements ICertificateArtifactRepository
{
  readonly rows = new Map<string, CertificateArtifactRecord>();

  async findRequiredArtifact(
    key: ArtifactKey,
  ): Promise<CertificateArtifactRecord | null> {
    for (const row of this.rows.values()) {
      if (
        row.certificateId === key.certificateId &&
        row.artifactType === key.artifactType &&
        row.templateVersion === key.templateVersion
      ) {
        return { ...row };
      }
    }
    return null;
  }

  async findById(
    artifactId: string,
  ): Promise<CertificateArtifactRecord | null> {
    const row = this.rows.get(artifactId);
    return row ? { ...row } : null;
  }

  async createPending(
    input: CreateArtifactInput,
  ): Promise<CertificateArtifactRecord> {
    const existing = await this.findRequiredArtifact({
      certificateId: input.certificateId,
      artifactType: input.artifactType,
      templateVersion: input.templateVersion,
    });
    if (existing) return existing;

    const now = new Date().toISOString();
    const record: CertificateArtifactRecord = {
      id: randomUUID(),
      certificateId: input.certificateId,
      artifactType: input.artifactType,
      templateVersion: input.templateVersion,
      status: "pending",
      storageProvider: input.storageProvider ?? "vercel_blob",
      storageContainer: null,
      storageKey: null,
      contentType: null,
      byteSize: null,
      checksumSha256: null,
      errorCode: null,
      errorMessage: null,
      attempts: 0,
      nextAttemptAt: null,
      generatedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    this.rows.set(record.id, record);
    return { ...record };
  }

  async markGenerating(
    input: MarkGeneratingInput,
  ): Promise<CertificateArtifactRecord | null> {
    const existing = this.rows.get(input.artifactId);
    if (!existing) return null;
    if (existing.status !== "pending" && existing.status !== "failed") {
      return null;
    }
    if (
      existing.nextAttemptAt &&
      new Date(existing.nextAttemptAt).getTime() > Date.now()
    ) {
      return null;
    }

    const updated: CertificateArtifactRecord = {
      ...existing,
      status: "generating",
      attempts: existing.attempts + 1,
      updatedAt: new Date().toISOString(),
    };
    this.rows.set(existing.id, updated);
    return { ...updated };
  }

  async markPendingForRegeneration(
    input: MarkPendingForRegenerationInput,
  ): Promise<CertificateArtifactRecord | null> {
    const existing = this.rows.get(input.artifactId);
    if (!existing) return null;

    const updated: CertificateArtifactRecord = {
      ...existing,
      status: "pending",
      storageContainer: null,
      storageKey: null,
      contentType: null,
      byteSize: null,
      checksumSha256: null,
      generatedAt: null,
      errorCode: input.reasonCode,
      errorMessage: input.reasonMessage,
      nextAttemptAt: null,
      updatedAt: new Date().toISOString(),
    };
    this.rows.set(existing.id, updated);
    return { ...updated };
  }

  async markReady(input: MarkReadyInput): Promise<void> {
    const existing = this.rows.get(input.artifactId);
    if (!existing) return;

    this.rows.set(existing.id, {
      ...existing,
      status: "ready",
      storageProvider: input.storageProvider ?? existing.storageProvider,
      storageContainer: input.storageContainer,
      storageKey: input.storageKey,
      contentType: input.contentType,
      byteSize: input.byteSize,
      checksumSha256: input.checksumSha256,
      generatedAt: input.generatedAt.toISOString(),
      errorCode: null,
      errorMessage: null,
      nextAttemptAt: null,
      updatedAt: new Date().toISOString(),
    });
  }

  async markFailed(input: MarkFailedInput): Promise<void> {
    const existing = this.rows.get(input.artifactId);
    if (!existing) return;

    this.rows.set(existing.id, {
      ...existing,
      status: "failed",
      errorCode: input.errorCode,
      errorMessage: input.errorMessage,
      nextAttemptAt: input.nextAttemptAt?.toISOString() ?? null,
      updatedAt: new Date().toISOString(),
    });
  }
}

export class InMemoryCertificateEventRepository
  implements ICertificateEventRepository
{
  readonly events: CertificateEventRecord[] = [];

  async append(input: AppendEventInput): Promise<CertificateEventRecord> {
    const record: CertificateEventRecord = {
      id: randomUUID(),
      certificateId: input.certificateId,
      eventType: input.eventType,
      actorId: input.actorId ?? null,
      actorRole: input.actorRole ?? null,
      ipRegion: input.ipRegion ?? null,
      userAgentHash: input.userAgentHash ?? null,
      metadata: input.metadata ?? {},
      occurredAt: new Date().toISOString(),
    };
    this.events.push(record);
    return record;
  }
}

export class InMemoryCertificateQueueRepository
  implements ICertificateQueueRepository
{
  readonly outbox = new Map<string, CertificateQueueOutboxRecord>();

  async createOutboxRow(
    input: CreateOutboxRowInput,
  ): Promise<CertificateQueueOutboxRecord> {
    for (const row of this.outbox.values()) {
      if (row.messageId === input.messageId) return { ...row };
    }
    const record: CertificateQueueOutboxRecord = {
      id: randomUUID(),
      artifactId: input.artifactId,
      certificateId: input.certificateId,
      messageId: input.messageId,
      queueName: input.queueName ?? "certificate-artifact-generation",
      status: "pending",
      attempts: 0,
      lastError: null,
      publishedAt: null,
      nextAttemptAt: null,
      createdAt: new Date().toISOString(),
    };
    this.outbox.set(record.id, record);
    return { ...record };
  }

  async markPublished(input: MarkOutboxPublishedInput): Promise<void> {
    const row = this.outbox.get(input.outboxId);
    if (!row) return;
    this.outbox.set(row.id, {
      ...row,
      status: "published",
      publishedAt: input.publishedAt.toISOString(),
    });
  }

  async findUnpublished(
    olderThanMs: number,
    limit: number,
  ): Promise<UnpublishedOutboxRow[]> {
    const cutoff = Date.now() - olderThanMs;
    return Array.from(this.outbox.values())
      .filter(
        (row) =>
          row.status === "pending" &&
          row.publishedAt === null &&
          new Date(row.createdAt).getTime() < cutoff,
      )
      .slice(0, limit)
      .map((row) => ({
        id: row.id,
        artifactId: row.artifactId,
        certificateId: row.certificateId,
        messageId: row.messageId,
      }));
  }
}
