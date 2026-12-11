import type { StorageProvider } from "@/db/schema/certificates-db.schema";

/**
 * Storage port — abstracts Vercel Blob, Azure Blob Storage, or in-memory.
 * Application services depend only on this interface.
 */
export interface CertificateStorageUploadInput {
  key: string;
  container: string;
  content: Buffer;
  contentType: string;
}

export interface CertificateStorageDownloadUrlInput {
  key: string;
  container: string;
  /** Stored provider for this artifact; enables multi-provider read fallback */
  storageProvider?: StorageProvider;
  /** TTL in seconds for signed URLs */
  expiresInSeconds?: number;
  /** Filename hint for Content-Disposition header in generated signed URLs */
  filename?: string;
}

export interface CertificateStorageMetadata {
  byteSize: number;
  contentType: string;
}

export interface ICertificateStoragePort {
  /** Active storage provider used by upload() */
  readonly primaryProvider?: StorageProvider;
  upload(input: CertificateStorageUploadInput): Promise<void>;
  getDownloadUrl(input: CertificateStorageDownloadUrlInput): Promise<string>;
  delete(key: string, container: string, storageProvider?: StorageProvider): Promise<void>;
  /** Check if a blob exists and return its metadata, or null if not found */
  getMetadata(
    key: string,
    container: string,
    storageProvider?: StorageProvider,
  ): Promise<CertificateStorageMetadata | null>;
}

/**
 * Derive the canonical blob storage key for a certificate artifact.
 * Keys are based on immutable identity (certificateNumber + templateVersion),
 * not on date or attempt count, so regeneration keeps a stable key.
 */
export function buildArtifactStorageKey(
  certificateNumber: string,
  templateVersion: string,
  artifactType: "pdf" | "png_preview",
): string {
  const filename = artifactType === "pdf" ? "certificate.pdf" : "certificate.png";
  return `certificates/${certificateNumber}/${templateVersion}/${filename}`;
}
