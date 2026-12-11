import test from "node:test";
import assert from "node:assert/strict";
import { CertificateArtifactGenerationService } from "./certificate-artifact-generation.service";
import {
  InMemoryCertificateArtifactRepository,
  InMemoryCertificateEventRepository,
  InMemoryCertificateRepository,
} from "./certificate-test-helpers";
import { FakeCertificateRendererAdapter } from "../infrastructure/fake/fake-certificate-renderer.adapter";
import { MemoryCertificateStorageAdapter } from "../infrastructure/fake/memory-certificate-storage.adapter";
import { buildArtifactStorageKey } from "../contracts/certificate-storage.port";
import { ARTIFACT_STORAGE_CONTAINER } from "../domain/certificate-policy";
import { CURRENT_TEMPLATE_VERSION } from "../domain/certificate-template";
import { CertificateError } from "../domain/certificate-errors";

async function createGenerationContext() {
  const certRepo = new InMemoryCertificateRepository();
  const artifactRepo = new InMemoryCertificateArtifactRepository();
  const eventRepo = new InMemoryCertificateEventRepository();
  const renderer = new FakeCertificateRendererAdapter();
  const storage = new MemoryCertificateStorageAdapter();

  const cert = await certRepo.createIssued({
    certificateNumber: "SX-TEST-0001-0002-0003-0004",
    userId: "user-1",
    recipientName: "Ada Lovelace",
    sourceType: "course_completion",
    sourceId: "22222222-2222-4222-8222-222222222222",
    programName: "Algorithms 101",
    completionDate: new Date("2026-10-01T10:00:00.000Z"),
    ruleVersion: "course_completion_v1",
    completionSource: "live",
  });

  const artifact = await artifactRepo.createPending({
    certificateId: cert.id,
    artifactType: "pdf",
    templateVersion: CURRENT_TEMPLATE_VERSION,
  });

  const service = new CertificateArtifactGenerationService(
    certRepo,
    artifactRepo,
    eventRepo,
    renderer,
    storage,
  );

  const jobMessage = {
    schemaVersion: 1 as const,
    artifactId: artifact.id,
    certificateId: cert.id,
    certificateNumber: cert.certificateNumber,
    artifactType: "pdf" as const,
    templateVersion: CURRENT_TEMPLATE_VERSION,
    requestedAt: new Date().toISOString(),
  };

  return { certRepo, artifactRepo, eventRepo, renderer, storage, cert, artifact, service, jobMessage };
}

test("processJob renders PDF, uploads to storage, and marks artifact ready", async () => {
  const { service, artifactRepo, storage, eventRepo, cert, artifact, jobMessage } =
    await createGenerationContext();

  await service.processJob(jobMessage);

  const updated = await artifactRepo.findById(artifact.id);
  assert.equal(updated?.status, "ready");
  assert.equal(updated?.contentType, "application/pdf");
  assert.ok((updated?.byteSize ?? 0) > 100);
  assert.ok(updated?.checksumSha256);

  const key = buildArtifactStorageKey(
    cert.certificateNumber,
    CURRENT_TEMPLATE_VERSION,
    "pdf",
  );
  const uploaded = storage.getContent(key, ARTIFACT_STORAGE_CONTAINER);
  assert.ok(uploaded);
  assert.equal(uploaded.subarray(0, 5).toString("ascii"), "%PDF-");
  assert.ok(eventRepo.events.some((e) => e.eventType === "certificate.artifact_ready"));
});

test("processJob skips when artifact is already ready", async () => {
  const { service, artifactRepo, eventRepo, jobMessage } =
    await createGenerationContext();

  await service.processJob(jobMessage);
  const countAfterFirst = eventRepo.events.length;

  await service.processJob(jobMessage);
  assert.equal(eventRepo.events.length, countAfterFirst);
  assert.equal((await artifactRepo.findById(jobMessage.artifactId))?.status, "ready");
});

test("processJob recovers inline when artifact is generating but file already exists in storage", async () => {
  const { service, artifactRepo, storage, cert, artifact, jobMessage } =
    await createGenerationContext();

  await artifactRepo.markGenerating({ artifactId: artifact.id });
  const key = buildArtifactStorageKey(
    cert.certificateNumber,
    CURRENT_TEMPLATE_VERSION,
    "pdf",
  );
  await storage.upload({
    key,
    container: ARTIFACT_STORAGE_CONTAINER,
    content: Buffer.from("%PDF-1.4 recovered"),
    contentType: "application/pdf",
  });

  await service.processJob(jobMessage);
  const recovered = await artifactRepo.findById(artifact.id);
  assert.equal(recovered?.status, "ready");
  assert.equal(recovered?.storageKey, key);
});

test("processJob rejects revoked certificates without uploading", async () => {
  const { service, certRepo, artifactRepo, storage, cert, artifact, jobMessage } =
    await createGenerationContext();

  await certRepo.markRevoked({
    certificateId: cert.id,
    revokedBy: "admin-1",
    reason: "Violation",
  });

  await service.processJob(jobMessage);

  const updated = await artifactRepo.findById(artifact.id);
  assert.equal(updated?.status, "failed");
  assert.equal(updated?.errorCode, "CERTIFICATE_REVOKED");
  assert.equal(updated?.nextAttemptAt, null);

  const key = buildArtifactStorageKey(
    cert.certificateNumber,
    CURRENT_TEMPLATE_VERSION,
    "pdf",
  );
  assert.equal(storage.getContent(key, ARTIFACT_STORAGE_CONTAINER), undefined);
});

test("processJob marks artifact failed with backoff and throws RENDER_FAILED on renderer error", async () => {
  const { certRepo, artifactRepo, eventRepo, storage, artifact, jobMessage } =
    await createGenerationContext();

  const failingRenderer = {
    async renderPdf(): Promise<never> {
      throw new Error("Font missing");
    },
  };

  const service = new CertificateArtifactGenerationService(
    certRepo,
    artifactRepo,
    eventRepo,
    failingRenderer,
    storage,
  );

  await assert.rejects(
    () => service.processJob(jobMessage),
    (err: unknown) => err instanceof CertificateError && err.code === "RENDER_FAILED",
  );

  const failed = await artifactRepo.findById(artifact.id);
  assert.equal(failed?.status, "failed");
  assert.equal(failed?.errorCode, "RENDER_FAILED");
  assert.ok(failed?.nextAttemptAt);
  assert.ok(eventRepo.events.some((e) => e.eventType === "certificate.artifact_failed"));
});

test("ensureArtifactReadyByNumber self-heals a pending artifact inline", async () => {
  const { service, artifactRepo, cert, artifact } =
    await createGenerationContext();

  const ready = await service.ensureArtifactReadyByNumber(cert.certificateNumber);
  assert.equal(ready, true);

  const updated = await artifactRepo.findById(artifact.id);
  assert.equal(updated?.status, "ready");
});
