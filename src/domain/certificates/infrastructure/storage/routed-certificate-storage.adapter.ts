import type { StorageProvider } from "@/db/schema/certificates-db.schema";
import type {
  CertificateStorageDownloadUrlInput,
  CertificateStorageMetadata,
  CertificateStorageUploadInput,
  ICertificateStoragePort,
} from "../../contracts/certificate-storage.port";

/**
 * RoutedCertificateStorageAdapter
 *
 * Writes new artifacts to the configured primary adapter (Vercel Blob by default
 * in production) while transparently serving reads/deletes for legacy artifacts
 * stored on another provider (e.g. Azure Blob rows created before migration).
 */
export class RoutedCertificateStorageAdapter implements ICertificateStoragePort {
  private readonly fallbackAdapters = new Map<
    StorageProvider,
    ICertificateStoragePort
  >();

  constructor(
    private readonly primary: ICertificateStoragePort,
    private readonly resolveFallback?: (
      provider: StorageProvider,
    ) => ICertificateStoragePort | null,
  ) {}

  get primaryProvider(): StorageProvider {
    return this.primary.primaryProvider ?? "vercel_blob";
  }

  async upload(input: CertificateStorageUploadInput): Promise<void> {
    await this.primary.upload(input);
  }

  async getDownloadUrl(
    input: CertificateStorageDownloadUrlInput,
  ): Promise<string> {
    return this.adapterFor(input.storageProvider).getDownloadUrl(input);
  }

  async delete(
    key: string,
    container: string,
    storageProvider?: StorageProvider,
  ): Promise<void> {
    await this.adapterFor(storageProvider).delete(key, container, storageProvider);
  }

  async getMetadata(
    key: string,
    container: string,
    storageProvider?: StorageProvider,
  ): Promise<CertificateStorageMetadata | null> {
    return this.adapterFor(storageProvider).getMetadata(
      key,
      container,
      storageProvider,
    );
  }

  private adapterFor(provider?: StorageProvider): ICertificateStoragePort {
    if (!provider || provider === this.primaryProvider) {
      return this.primary;
    }

    const cached = this.fallbackAdapters.get(provider);
    if (cached) {
      return cached;
    }

    const created = this.resolveFallback?.(provider);
    if (!created) {
      return this.primary;
    }

    this.fallbackAdapters.set(provider, created);
    return created;
  }
}
