import test from "node:test";
import assert from "node:assert/strict";
import { CertificateDownloadQueryService } from "./certificate-download-query.service";
import {
  InMemoryCertificateArtifactRepository,
  InMemoryCertificateEventRepository,
  InMemoryCertificateRepository,
} from "./certificate-test-helpers";
import { MemoryCertificateStorageAdapter } from "../infrastructure/fake/memory-certificate-storage.adapter";
import { CertificateError } from "../domain/certificate-errors";
import { CURRENT_TEMPLATE_VERSION } from "../domain/certificate-template";
import { ARTIFACT_STORAGE_CONTAINER } from "../domain/certificate-policy";

async function createDownloadContext() {
  const certRepo = new InMemoryCertificateRepository();
  const artifactRepo = new InMemoryCertificateArtifactRepository();
  const eventRepo = new InMemoryCertificateEventRepository();
  const storage = new MemoryCertificateStorageAdapter();

  const service = new CertificateDownloadQueryService(
    certRepo,
    artifactRepo,
    eventRepo,
    storage,
  );

  const cert = await certRepo.createIssued({
    certificateNumber: "SX-DL-0001-0002-0003-0004",
    userId: "user-1",
    recipientName: "Ada Lovelace",
    sourceType: "course_completion",
    sourceId: "22222222-2222-4222-8222-222222222222",
    programName: "Algorithms 101",
    completionDate: new Date("2026-10-01T10:00:00.000Z"),
    ruleVersion: "course_completion_v1",
    completionSource: "live",
  });

  return { certRepo, artifactRepo, eventRepo, storage, service, cert };
}

test("getDownloadUrl throws CERTIFICATE_NOT_FOUND for unknown number", async () => {
  const { service } = await createDownloadContext();

  await assert.rejects(
    () => service.getDownloadUrl("SX-DOES-NOT-EXIST"),
    (err: unknown) =>
      err instanceof CertificateError && err.code === "CERTIFICATE_NOT_FOUND",
  );
});

test("getDownloadUrl throws CERTIFICATE_REVOKED for revoked certificate", async () => {
  const { service, certRepo, cert } = await createDownloadContext();
  await certRepo.markRevoked({
    certificateId: cert.id,
    revokedBy: "admin-1",
    reason: "Revoked",
  });

  await assert.rejects(
    () => service.getDownloadUrl(cert.certificateNumber),
    (err: unknown) =>
      err instanceof CertificateError && err.code === "CERTIFICATE_REVOKED",
  );
});

test("getDownloadUrl throws ARTIFACT_NOT_READY when artifact is pending", async () => {
  const { service, artifactRepo, cert } = await createDownloadContext();
  await artifactRepo.createPending({
    certificateId: cert.id,
    artifactType: "pdf",
    templateVersion: CURRENT_TEMPLATE_VERSION,
  });

  await assert.rejects(
    () => service.getDownloadUrl(cert.certificateNumber),
    (err: unknown) =>
      err instanceof CertificateError && err.code === "ARTIFACT_NOT_READY",
  );
});

test("getDownloadUrl returns signed URL and logs certificate.downloaded when ready", async () => {
  const { service, artifactRepo, storage, eventRepo, cert } =
    await createDownloadContext();

  const artifact = await artifactRepo.createPending({
    certificateId: cert.id,
    artifactType: "pdf",
    templateVersion: CURRENT_TEMPLATE_VERSION,
  });

  const storageKey = `certificates/${cert.certificateNumber}/${CURRENT_TEMPLATE_VERSION}/certificate.pdf`;
  await storage.upload({
    key: storageKey,
    container: ARTIFACT_STORAGE_CONTAINER,
    content: Buffer.from("%PDF-1.4 content"),
    contentType: "application/pdf",
  });

  await artifactRepo.markReady({
    artifactId: artifact.id,
    storageContainer: ARTIFACT_STORAGE_CONTAINER,
    storageKey,
    contentType: "application/pdf",
    byteSize: 16,
    checksumSha256: "abc",
    generatedAt: new Date(),
  });

  const url = await service.getDownloadUrl(cert.certificateNumber);
  assert.ok(url.includes(encodeURIComponent(storageKey)));

  // allow fire-and-forget append microtask to settle
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.ok(eventRepo.events.some((e) => e.eventType === "certificate.downloaded"));
});
