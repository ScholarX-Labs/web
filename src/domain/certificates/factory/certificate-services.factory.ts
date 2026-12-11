/**
 * Certificate domain factory.
 *
 * Wires all ports, adapters, repositories, and application services together.
 * Route handlers and server actions call this factory — they never import
 * infrastructure or SDK types directly.
 *
 * Environment selection:
 * - CERTIFICATE_STORAGE_ADAPTER=vercel|azure|memory (default: vercel in prod, memory in dev/test)
 * - CERTIFICATE_RENDERER_ADAPTER=pdf-lib|fake|playwright (default: pdf-lib in dev/prod, fake in test)
 * - CERTIFICATE_LEGACY_OUTBOX_ENABLED=true|false (default: false)
 */
import { db } from "@/db";
import type { StorageProvider } from "@/db/schema/certificates-db.schema";
import { DrizzleCertificateRepository } from "../infrastructure/db/drizzle-certificate.repository";
import { DrizzleCertificateArtifactRepository } from "../infrastructure/db/drizzle-certificate-artifact.repository";
import { DrizzleCertificateEventRepository } from "../infrastructure/db/drizzle-certificate-event.repository";
import { DrizzleCertificateQueueRepository } from "../infrastructure/db/drizzle-certificate-queue.repository";
import { MemoryCertificateStorageAdapter } from "../infrastructure/fake/memory-certificate-storage.adapter";
import { FakeCertificateRendererAdapter } from "../infrastructure/fake/fake-certificate-renderer.adapter";
import { PdfLibCertificateRendererAdapter } from "../infrastructure/rendering/pdf-lib-certificate-renderer.adapter";
import { VercelBlobCertificateStorageAdapter } from "../infrastructure/vercel/vercel-blob-certificate-storage.adapter";
import { RoutedCertificateStorageAdapter } from "../infrastructure/storage/routed-certificate-storage.adapter";
import { CertificateIssueService } from "../application/certificate-issue.service";
import { CertificateVerificationQueryService } from "../application/certificate-verification-query.service";
import { CertificateDownloadQueryService } from "../application/certificate-download-query.service";
import { CertificateRevocationService } from "../application/certificate-revocation.service";
import { CertificateArtifactGenerationService } from "../application/certificate-artifact-generation.service";
import type { ICertificateStoragePort } from "../contracts/certificate-storage.port";
import type { ICertificateRendererPort } from "../contracts/certificate-renderer.port";

export interface CertificateDomainServices {
  issueService: CertificateIssueService;
  verificationQuery: CertificateVerificationQueryService;
  downloadQuery: CertificateDownloadQueryService;
  revocationService: CertificateRevocationService;
  generationService: CertificateArtifactGenerationService;
}

export interface CertificateWorkerServices {
  generationService: CertificateArtifactGenerationService;
}

declare global {
  var __MEMORY_CERTIFICATE_STORAGE__: MemoryCertificateStorageAdapter | undefined;
}

let cachedRenderer: ICertificateRendererPort | undefined;
let cachedRendererKey: string | undefined;

function getMemoryStorageSingleton(): MemoryCertificateStorageAdapter {
  if (!globalThis.__MEMORY_CERTIFICATE_STORAGE__) {
    globalThis.__MEMORY_CERTIFICATE_STORAGE__ =
      new MemoryCertificateStorageAdapter();
  }
  return globalThis.__MEMORY_CERTIFICATE_STORAGE__;
}

function buildAzureFallbackAdapter(): ICertificateStoragePort | null {
  if (!process.env.AZURE_STORAGE_CONNECTION_STRING) {
    return null;
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { AzureBlobCertificateStorageAdapter } = require(
    "../infrastructure/azure/azure-blob-certificate-storage.adapter",
  );
  return new AzureBlobCertificateStorageAdapter();
}

function buildStoragePort(): ICertificateStoragePort {
  const configured = process.env.CERTIFICATE_STORAGE_ADAPTER;
  const adapter =
    configured ??
    (process.env.NODE_ENV === "production" ? "vercel" : "memory");

  if (adapter === "vercel") {
    const primary = new VercelBlobCertificateStorageAdapter();
    return new RoutedCertificateStorageAdapter(primary, (provider: StorageProvider) => {
      if (provider === "azure_blob") return buildAzureFallbackAdapter();
      if (provider === "memory") return getMemoryStorageSingleton();
      return null;
    });
  }

  if (adapter === "azure") {
    const primary = buildAzureFallbackAdapter();
    if (!primary) {
      throw new Error(
        "CERTIFICATE_STORAGE_ADAPTER=azure requires AZURE_STORAGE_CONNECTION_STRING.",
      );
    }
    return new RoutedCertificateStorageAdapter(primary, (provider: StorageProvider) => {
      if (provider === "vercel_blob" && process.env.BLOB_READ_WRITE_TOKEN) {
        return new VercelBlobCertificateStorageAdapter();
      }
      return null;
    });
  }

  return getMemoryStorageSingleton();
}

function buildRendererPort(): ICertificateRendererPort {
  const adapter =
    process.env.CERTIFICATE_RENDERER_ADAPTER ??
    (process.env.NODE_ENV === "test" ? "fake" : "pdf-lib");

  if (cachedRenderer && cachedRendererKey === adapter) {
    return cachedRenderer;
  }

  if (adapter === "playwright") {
    // Legacy container-only renderer kept for rollback compatibility
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PlaywrightCertificateRendererAdapter } = require(
      "../infrastructure/rendering/playwright-certificate-renderer.adapter",
    );
    cachedRenderer = new PlaywrightCertificateRendererAdapter();
  } else if (adapter === "fake") {
    cachedRenderer = new FakeCertificateRendererAdapter();
  } else {
    cachedRenderer = new PdfLibCertificateRendererAdapter();
  }

  cachedRendererKey = adapter;
  return cachedRenderer!;
}

/**
 * Create all certificate domain services for use in route handlers,
 * server actions, and background `after()` tasks.
 */
export function createCertificateDomain(): CertificateDomainServices {
  const certRepo = new DrizzleCertificateRepository();
  const artifactRepo = new DrizzleCertificateArtifactRepository();
  const eventRepo = new DrizzleCertificateEventRepository();
  const queueRepo = new DrizzleCertificateQueueRepository();
  const storagePort = buildStoragePort();
  const rendererPort = buildRendererPort();

  return {
    issueService: new CertificateIssueService(
      certRepo,
      artifactRepo,
      eventRepo,
      queueRepo,
      {
        runInTransaction: (fn) =>
          db.transaction(async (tx) =>
            fn({
              certificateRepo: new DrizzleCertificateRepository(tx),
              artifactRepo: new DrizzleCertificateArtifactRepository(tx),
              eventRepo: new DrizzleCertificateEventRepository(tx),
              queueRepo: new DrizzleCertificateQueueRepository(tx),
            }),
          ),
        legacyOutboxEnabled:
          process.env.CERTIFICATE_LEGACY_OUTBOX_ENABLED === "true",
        defaultStorageProvider: storagePort.primaryProvider ?? "vercel_blob",
      },
    ),
    verificationQuery: new CertificateVerificationQueryService(
      certRepo,
      artifactRepo,
      eventRepo,
    ),
    downloadQuery: new CertificateDownloadQueryService(
      certRepo,
      artifactRepo,
      eventRepo,
      storagePort,
    ),
    revocationService: new CertificateRevocationService(certRepo, eventRepo),
    generationService: new CertificateArtifactGenerationService(
      certRepo,
      artifactRepo,
      eventRepo,
      rendererPort,
      storagePort,
    ),
  };
}

/**
 * Create services for the legacy worker process.
 * Kept for rollback compatibility while the ACA worker is deprecated.
 */
export function createCertificateWorkerDomain(): CertificateWorkerServices {
  const { generationService } = createCertificateDomain();
  return { generationService };
}
