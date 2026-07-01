import { describe, expect, it, vi } from "vitest";
import {
  createAzureBlobObjectStorageClient,
  createConfiguredObjectStorage,
  createGcsObjectStorageClient,
  createRuntimeFileContent,
  createS3ObjectStorageClient,
} from "./index.js";

describe("object storage clients", () => {
  it("writes and reads GCS objects with provider-native URLs", async () => {
    const requests: { url: string; init?: { method?: string; headers?: Record<string, string> } }[] = [];
    const fetch = vi.fn(async (url: string | URL, init?: { method?: string; headers?: Record<string, string> }) => {
      requests.push({ url: String(url), init });
      return new Response(init?.method === "GET" ? "stored object" : "", { status: 200 });
    });
    const client = createGcsObjectStorageClient({
      endpoint: "https://storage.googleapis.test",
      accessToken: "token_1",
      bucket: "portfolio-evidence",
      fetch,
    });
    const content = createRuntimeFileContent({
      fileId: "file_1",
      activityId: "activity_1",
      originalFilename: "note.txt",
      storageProvider: "gcs",
      storageBucket: "portfolio-evidence",
      storageKey: "gcs/portfolio-evidence/activity_1/file_1",
      mimeType: "text/plain",
      contentText: "stored object",
    });

    await client.putObject(content);
    const read = await client.getObject(content);

    expect(requests[0]).toMatchObject({
      url:
        "https://storage.googleapis.test/upload/storage/v1/b/portfolio-evidence/o?uploadType=media&name=gcs%2Fportfolio-evidence%2Factivity_1%2Ffile_1",
      init: {
        method: "POST",
        headers: expect.objectContaining({ authorization: "Bearer token_1" }),
      },
    });
    expect(requests[1]).toMatchObject({
      url:
        "https://storage.googleapis.test/storage/v1/b/portfolio-evidence/o/gcs%2Fportfolio-evidence%2Factivity_1%2Ffile_1?alt=media",
      init: { method: "GET" },
    });
    expect(read).toMatchObject({
      storageProvider: "gcs",
      storageBucket: "portfolio-evidence",
      storageKey: "gcs/portfolio-evidence/activity_1/file_1",
      contentBase64: Buffer.from("stored object").toString("base64"),
    });
  });

  it("writes and reads Azure Blob objects with SAS URLs", async () => {
    const requests: { url: string; init?: { method?: string; headers?: Record<string, string> } }[] = [];
    const fetch = vi.fn(async (url: string | URL, init?: { method?: string; headers?: Record<string, string> }) => {
      requests.push({ url: String(url), init });
      return new Response(init?.method === "GET" ? "blob object" : "", { status: 200 });
    });
    const client = createAzureBlobObjectStorageClient({
      endpoint: "https://account.blob.core.windows.test",
      sasToken: "?sv=test&sig=secret",
      container: "portfolio-evidence",
      fetch,
    });
    const content = createRuntimeFileContent({
      fileId: "file_1",
      activityId: "activity_1",
      originalFilename: "note.txt",
      storageProvider: "azure_blob",
      storageBucket: "portfolio-evidence",
      storageKey: "azure_blob/portfolio-evidence/activity_1/file_1",
      mimeType: "text/plain",
      contentText: "blob object",
    });

    await client.putObject(content);
    const read = await client.getObject(content);

    expect(requests[0]).toMatchObject({
      url:
        "https://account.blob.core.windows.test/portfolio-evidence/azure_blob/portfolio-evidence/activity_1/file_1?sv=test&sig=secret",
      init: {
        method: "PUT",
        headers: expect.objectContaining({ "x-ms-blob-type": "BlockBlob" }),
      },
    });
    expect(requests[1]).toMatchObject({
      url:
        "https://account.blob.core.windows.test/portfolio-evidence/azure_blob/portfolio-evidence/activity_1/file_1?sv=test&sig=secret",
      init: { method: "GET" },
    });
    expect(read?.contentBase64).toBe(Buffer.from("blob object").toString("base64"));
  });

  it("signs S3-compatible object requests", async () => {
    const requests: { url: string; init?: { method?: string; headers?: Record<string, string> } }[] = [];
    const fetch = vi.fn(async (url: string | URL, init?: { method?: string; headers?: Record<string, string> }) => {
      requests.push({ url: String(url), init });
      return new Response(init?.method === "GET" ? "s3 object" : "", { status: 200 });
    });
    const client = createS3ObjectStorageClient({
      endpoint: "https://s3.example.test",
      region: "eu-west-2",
      accessKeyId: "access",
      secretAccessKey: "secret",
      bucket: "portfolio-evidence",
      fetch,
    });
    const content = createRuntimeFileContent({
      fileId: "file_1",
      activityId: "activity_1",
      originalFilename: "note.txt",
      storageProvider: "s3",
      storageBucket: "portfolio-evidence",
      storageKey: "s3/portfolio-evidence/activity_1/file_1",
      mimeType: "text/plain",
      contentText: "s3 object",
    });

    await client.putObject(content);
    const read = await client.getObject(content);

    expect(requests[0]).toMatchObject({
      url: "https://s3.example.test/portfolio-evidence/s3/portfolio-evidence/activity_1/file_1",
      init: {
        method: "PUT",
        headers: expect.objectContaining({
          authorization: expect.stringContaining("AWS4-HMAC-SHA256"),
          "x-amz-content-sha256": content.sha256Hash,
        }),
      },
    });
    expect(read?.contentBase64).toBe(Buffer.from("s3 object").toString("base64"));
  });

  it("creates configured clients from explicit provider environment", () => {
    expect(
      createConfiguredObjectStorage({
        EPORTFOLIO_OBJECT_STORAGE_PROVIDER: "azure_blob",
        EPORTFOLIO_AZURE_BLOB_ENDPOINT: "https://account.blob.core.windows.test",
        EPORTFOLIO_AZURE_BLOB_SAS_TOKEN: "sv=test&sig=secret",
        EPORTFOLIO_OBJECT_STORAGE_BUCKET: "portfolio-evidence",
      })
    ).toBeTruthy();
  });
});
