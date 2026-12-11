import { BlobNotFoundError, del, getDownloadUrl, head, put } from "@vercel/blob";
import type {
  CertificateStorageDownloadUrlInput,
  CertificateStorageMetadata,
  CertificateStorageUploadInput,
  ICertificateStoragePort,
} from "../../contracts/certificate-storage.port";
import { CertificateError } from "../../domain/certificate-errors";

/**
 * VercelBlobCertificateStorageAdapter
 *
 * Primary storage adapter for certificate PDFs on Vercel.
 * Requires BLOB_READ_WRITE_TOKEN (auto-injected when Vercel Blob is linked).
 */
export class VercelBlobCertificateStorageAdapter
  implements ICertificateStoragePort
{
  readonly primaryProvider = "vercel_blob" as const;

  async upload(input: CertificateStorageUploadInput): Promise<void> {
    try {
      await put(input.key, input.content, {
        access: "public",
        contentType: input.contentType,
        addRandomSuffix: false,
        allowOverwrite: true,
        cacheControlMaxAge: 60 * 60 * 24 * 30, // 30 days (keys are versioned)
      });
    } catch (error) {
      console.error("[VercelBlobCertificateStorage] Upload failed:", error);
      throw new CertificateError(
        "STORAGE_UPLOAD_FAILED",
        502,
        "Failed to upload certificate artifact to Vercel Blob.",
        { key: input.key },
      );
    }
  }

  async getDownloadUrl(
    input: CertificateStorageDownloadUrlInput,
  ): Promise<string> {
    if (/^https?:\/\//i.test(input.key)) {
      return getDownloadUrl(input.key);
    }

    const metadata = await head(input.key);
    return metadata.downloadUrl;
  }

  async delete(key: string): Promise<void> {
    await del(key);
  }

  async getMetadata(key: string): Promise<CertificateStorageMetadata | null> {
    try {
      const metadata = await head(key);
      return {
        byteSize: metadata.size,
        contentType: metadata.contentType,
      };
    } catch (error) {
      if (error instanceof BlobNotFoundError) {
        return null;
      }
      throw error;
    }
  }
}
