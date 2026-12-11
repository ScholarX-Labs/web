import test from "node:test";
import assert from "node:assert/strict";
import { RoutedCertificateStorageAdapter } from "./routed-certificate-storage.adapter";
import { MemoryCertificateStorageAdapter } from "../fake/memory-certificate-storage.adapter";
import type { ICertificateStoragePort } from "../../contracts/certificate-storage.port";

test("RoutedCertificateStorageAdapter writes to primary and routes reads by stored provider", async () => {
  const primary: ICertificateStoragePort = {
    ...new MemoryCertificateStorageAdapter(),
    primaryProvider: "vercel_blob",
    async upload(input) {
      primaryUploads.push(input.key);
    },
    async getDownloadUrl(input) {
      return `https://vercel.example/${input.key}`;
    },
    async delete() {},
    async getMetadata() {
      return { byteSize: 100, contentType: "application/pdf" };
    },
  };
  const primaryUploads: string[] = [];

  const azureFallback: ICertificateStoragePort = {
    primaryProvider: "azure_blob",
    async upload() {
      throw new Error("Should not write to fallback");
    },
    async getDownloadUrl(input) {
      return `https://azure.example/${input.key}?sig=1`;
    },
    async delete() {},
    async getMetadata() {
      return { byteSize: 200, contentType: "application/pdf" };
    },
  };

  const routed = new RoutedCertificateStorageAdapter(primary, (provider) =>
    provider === "azure_blob" ? azureFallback : null,
  );

  await routed.upload({
    key: "certificates/SX-1/scholarx-v1/certificate.pdf",
    container: "certificates",
    content: Buffer.from("pdf"),
    contentType: "application/pdf",
  });
  assert.deepEqual(primaryUploads, ["certificates/SX-1/scholarx-v1/certificate.pdf"]);

  const vercelUrl = await routed.getDownloadUrl({
    key: "certificates/SX-1/scholarx-v1/certificate.pdf",
    container: "certificates",
    storageProvider: "vercel_blob",
  });
  assert.equal(vercelUrl, "https://vercel.example/certificates/SX-1/scholarx-v1/certificate.pdf");

  const azureUrl = await routed.getDownloadUrl({
    key: "certificates/SX-LEGACY/scholarx-v1/certificate.pdf",
    container: "certificates",
    storageProvider: "azure_blob",
  });
  assert.equal(
    azureUrl,
    "https://azure.example/certificates/SX-LEGACY/scholarx-v1/certificate.pdf?sig=1",
  );
});
