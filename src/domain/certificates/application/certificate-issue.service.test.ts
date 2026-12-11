import test from "node:test";
import assert from "node:assert/strict";
import { CertificateIssueService } from "./certificate-issue.service";
import {
  InMemoryCertificateArtifactRepository,
  InMemoryCertificateEventRepository,
  InMemoryCertificateQueueRepository,
  InMemoryCertificateRepository,
} from "./certificate-test-helpers";
import { CURRENT_TEMPLATE_VERSION } from "../domain/certificate-template";

function createIssueTestContext() {
  const certRepo = new InMemoryCertificateRepository();
  const artifactRepo = new InMemoryCertificateArtifactRepository();
  const eventRepo = new InMemoryCertificateEventRepository();
  const queueRepo = new InMemoryCertificateQueueRepository();
  const service = new CertificateIssueService(
    certRepo,
    artifactRepo,
    eventRepo,
    queueRepo,
  );
  return { certRepo, artifactRepo, eventRepo, queueRepo, service };
}

const baseInput = {
  userId: "user-1",
  courseId: "11111111-1111-4111-8111-111111111111",
  courseProgressId: "22222222-2222-4222-8222-222222222222",
  completedAt: new Date("2026-10-01T10:00:00.000Z"),
  recipientName: "Ada Lovelace",
  recipientEmail: "ada@example.com",
  courseTitle: "Algorithms 101",
  completionSource: "live" as const,
};

test("issueForCourseCompletion creates certificate, pending artifact, and issued event", async () => {
  const { service, certRepo, artifactRepo, eventRepo } = createIssueTestContext();

  const result = await service.issueForCourseCompletion(baseInput);

  assert.equal(result.alreadyIssued, false);
  assert.equal(result.artifactStatus, "pending");
  assert.match(result.certificate.certificateNumber, /^SX-/);
  assert.equal(certRepo.rows.size, 1);
  assert.equal(artifactRepo.rows.size, 1);
  assert.equal(result.artifact.templateVersion, CURRENT_TEMPLATE_VERSION);
  assert.ok(eventRepo.events.some((e) => e.eventType === "certificate.issued"));
});

test("issueForCourseCompletion is idempotent for the same source key", async () => {
  const { service, certRepo, artifactRepo } = createIssueTestContext();

  const first = await service.issueForCourseCompletion(baseInput);
  const second = await service.issueForCourseCompletion(baseInput);

  assert.equal(first.alreadyIssued, false);
  assert.equal(second.alreadyIssued, true);
  assert.equal(second.certificate.id, first.certificate.id);
  assert.equal(
    second.certificate.certificateNumber,
    first.certificate.certificateNumber,
  );
  assert.equal(certRepo.rows.size, 1);
  assert.equal(artifactRepo.rows.size, 1);
});

test("issueForCourseCompletion retries on certificate_number unique collision", async () => {
  const { service, certRepo } = createIssueTestContext();
  certRepo.forcedDuplicateNumberAttempts = 2;

  const result = await service.issueForCourseCompletion(baseInput);

  assert.equal(result.alreadyIssued, false);
  assert.equal(certRepo.forcedDuplicateNumberAttempts, 0);
  assert.equal(certRepo.rows.size, 1);
});

test("issueForCourseCompletion repairs stale pending artifact on re-issue", async () => {
  const { service, artifactRepo } = createIssueTestContext();

  const first = await service.issueForCourseCompletion(baseInput);
  const existing = artifactRepo.rows.get(first.artifact.id)!;
  artifactRepo.rows.set(existing.id, {
    ...existing,
    updatedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  });

  const second = await service.issueForCourseCompletion(baseInput);
  const repaired = artifactRepo.rows.get(first.artifact.id)!;

  assert.equal(second.alreadyIssued, true);
  assert.equal(repaired.errorCode, "STALE_PENDING_REPAIR");
});
