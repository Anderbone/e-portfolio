import { createHash, createHmac } from "node:crypto";

export type StoredFile = {
  key: string;
  name: string;
};

export type RuntimeStorageProvider = "runtime" | "s3" | "gcs" | "azure_blob";

export type RuntimeFileContent = {
  fileId: string;
  storageProvider: RuntimeStorageProvider;
  storageBucket?: string;
  storageKey: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  sha256Hash: string;
  contentBase64: string;
  createdAt: string;
};

export type ObjectStorageDescriptor = Omit<RuntimeFileContent, "contentBase64" | "createdAt"> & {
  createdAt?: string;
};

export type ObjectStorageClient = {
  putObject(content: RuntimeFileContent): Promise<void>;
  getObject(descriptor: ObjectStorageDescriptor): Promise<RuntimeFileContent | undefined>;
  deleteObject?(descriptor: ObjectStorageDescriptor): Promise<void>;
};

type FetchLike = (
  input: string | URL,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: BodyInit;
  }
) => Promise<Response>;

export function createRuntimeFileContent(input: {
  fileId: string;
  activityId: string;
  originalFilename: string;
  storageProvider?: RuntimeStorageProvider;
  storageBucket?: string;
  storageKey?: string;
  mimeType?: string;
  contentText: string;
  createdAt?: string;
}): RuntimeFileContent {
  return createRuntimeFileContentFromBytes({
    ...input,
    contentBytes: Buffer.from(input.contentText, "utf8")
  });
}

export function createRuntimeFileContentFromBytes(input: {
  fileId: string;
  activityId: string;
  originalFilename: string;
  storageProvider?: RuntimeStorageProvider;
  storageBucket?: string;
  storageKey?: string;
  mimeType?: string;
  contentBytes: ArrayBuffer | Uint8Array;
  createdAt?: string;
}): RuntimeFileContent {
  const originalFilename = input.originalFilename.trim();
  if (!originalFilename) throw new Error("Runtime file filename is required.");

  const content =
    input.contentBytes instanceof ArrayBuffer
      ? Buffer.from(input.contentBytes)
      : Buffer.from(input.contentBytes);
  const storageProvider = input.storageProvider ?? "runtime";
  const storageBucket = input.storageBucket?.trim() || undefined;
  const storageKey =
    input.storageKey?.trim() ||
    [storageProvider, storageBucket, input.activityId, input.fileId]
      .filter((part): part is string => Boolean(part))
      .map((part) => part.trim().replaceAll("/", "_"))
      .join("/");

  return {
    fileId: input.fileId,
    storageProvider,
    storageBucket,
    storageKey,
    originalFilename,
    mimeType: input.mimeType?.trim() || "application/octet-stream",
    sizeBytes: content.byteLength,
    sha256Hash: createHash("sha256").update(content).digest("hex"),
    contentBase64: content.toString("base64"),
    createdAt: input.createdAt ?? new Date().toISOString()
  };
}

export function runtimeFileContentBytes(content: RuntimeFileContent) {
  return Buffer.from(content.contentBase64, "base64");
}

export function createConfiguredObjectStorage(
  env: Record<string, string | undefined> = process.env,
  fetchImpl: FetchLike = globalThis.fetch.bind(globalThis)
): ObjectStorageClient | undefined {
  const provider = env.EPORTFOLIO_OBJECT_STORAGE_PROVIDER ?? env.EPORTFOLIO_STORAGE_PROVIDER;
  if (!provider) return undefined;

  if (provider === "s3") {
    return createS3ObjectStorageClient({
      endpoint: requiredEnv(env, "EPORTFOLIO_S3_ENDPOINT"),
      region: requiredEnv(env, "EPORTFOLIO_S3_REGION"),
      accessKeyId: requiredEnv(env, "EPORTFOLIO_S3_ACCESS_KEY_ID"),
      secretAccessKey: requiredEnv(env, "EPORTFOLIO_S3_SECRET_ACCESS_KEY"),
      bucket: env.EPORTFOLIO_OBJECT_STORAGE_BUCKET,
      fetch: fetchImpl,
    });
  }
  if (provider === "gcs") {
    return createGcsObjectStorageClient({
      endpoint: env.EPORTFOLIO_GCS_ENDPOINT ?? "https://storage.googleapis.com",
      accessToken: requiredEnv(env, "EPORTFOLIO_GCS_ACCESS_TOKEN"),
      bucket: env.EPORTFOLIO_OBJECT_STORAGE_BUCKET,
      fetch: fetchImpl,
    });
  }
  if (provider === "azure_blob") {
    return createAzureBlobObjectStorageClient({
      endpoint: requiredEnv(env, "EPORTFOLIO_AZURE_BLOB_ENDPOINT"),
      sasToken: requiredEnv(env, "EPORTFOLIO_AZURE_BLOB_SAS_TOKEN"),
      container: env.EPORTFOLIO_OBJECT_STORAGE_BUCKET,
      fetch: fetchImpl,
    });
  }

  throw new Error(`Unsupported object storage provider: ${provider}`);
}

export function createS3ObjectStorageClient(input: {
  endpoint: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket?: string;
  fetch?: FetchLike;
}): ObjectStorageClient {
  const fetchImpl = input.fetch ?? globalThis.fetch.bind(globalThis);
  return {
    async putObject(content) {
      const bucket = content.storageBucket ?? input.bucket;
      if (!bucket) throw new Error("S3 bucket is required.");
      const body = runtimeFileContentBytes(content);
      const url = objectUrl(input.endpoint, bucket, content.storageKey);
      const headers = s3SignedHeaders({
        method: "PUT",
        url,
        body,
        contentType: content.mimeType,
        region: input.region,
        accessKeyId: input.accessKeyId,
        secretAccessKey: input.secretAccessKey,
      });
      headers["content-length"] = String(body.byteLength);
      await assertStorageResponse(
        fetchImpl(url, { method: "PUT", headers, body: bufferBody(body) }),
        "put S3 object"
      );
    },
    async getObject(descriptor) {
      const bucket = descriptor.storageBucket ?? input.bucket;
      if (!bucket) throw new Error("S3 bucket is required.");
      const url = objectUrl(input.endpoint, bucket, descriptor.storageKey);
      const headers = s3SignedHeaders({
        method: "GET",
        url,
        body: Buffer.alloc(0),
        contentType: descriptor.mimeType,
        region: input.region,
        accessKeyId: input.accessKeyId,
        secretAccessKey: input.secretAccessKey,
      });
      const response = await fetchImpl(url, { method: "GET", headers });
      if (response.status === 404) return undefined;
      await assertStorageResponse(Promise.resolve(response), "get S3 object");
      return contentFromResponse(response, descriptor);
    },
  };
}

export function createGcsObjectStorageClient(input: {
  endpoint?: string;
  accessToken: string;
  bucket?: string;
  fetch?: FetchLike;
}): ObjectStorageClient {
  const endpoint = trimTrailingSlash(input.endpoint ?? "https://storage.googleapis.com");
  const fetchImpl = input.fetch ?? globalThis.fetch.bind(globalThis);
  return {
    async putObject(content) {
      const bucket = content.storageBucket ?? input.bucket;
      if (!bucket) throw new Error("GCS bucket is required.");
      const body = runtimeFileContentBytes(content);
      const url =
        `${endpoint}/upload/storage/v1/b/${encodeURIComponent(bucket)}/o` +
        `?uploadType=media&name=${encodeURIComponent(content.storageKey)}`;
      await assertStorageResponse(
        fetchImpl(url, {
          method: "POST",
          headers: {
            authorization: `Bearer ${input.accessToken}`,
            "content-type": content.mimeType,
            "content-length": String(body.byteLength),
          },
          body: bufferBody(body),
        }),
        "put GCS object"
      );
    },
    async getObject(descriptor) {
      const bucket = descriptor.storageBucket ?? input.bucket;
      if (!bucket) throw new Error("GCS bucket is required.");
      const url =
        `${endpoint}/storage/v1/b/${encodeURIComponent(bucket)}/o/` +
        `${encodeURIComponent(descriptor.storageKey)}?alt=media`;
      const response = await fetchImpl(url, {
        method: "GET",
        headers: { authorization: `Bearer ${input.accessToken}` },
      });
      if (response.status === 404) return undefined;
      await assertStorageResponse(Promise.resolve(response), "get GCS object");
      return contentFromResponse(response, descriptor);
    },
  };
}

export function createAzureBlobObjectStorageClient(input: {
  endpoint: string;
  sasToken: string;
  container?: string;
  fetch?: FetchLike;
}): ObjectStorageClient {
  const fetchImpl = input.fetch ?? globalThis.fetch.bind(globalThis);
  return {
    async putObject(content) {
      const container = content.storageBucket ?? input.container;
      if (!container) throw new Error("Azure Blob container is required.");
      const body = runtimeFileContentBytes(content);
      const url = azureBlobUrl(input.endpoint, container, content.storageKey, input.sasToken);
      await assertStorageResponse(
        fetchImpl(url, {
          method: "PUT",
          headers: {
            "content-type": content.mimeType,
            "content-length": String(body.byteLength),
            "x-ms-blob-type": "BlockBlob",
            "x-ms-version": "2023-11-03",
          },
          body: bufferBody(body),
        }),
        "put Azure Blob object"
      );
    },
    async getObject(descriptor) {
      const container = descriptor.storageBucket ?? input.container;
      if (!container) throw new Error("Azure Blob container is required.");
      const url = azureBlobUrl(input.endpoint, container, descriptor.storageKey, input.sasToken);
      const response = await fetchImpl(url, { method: "GET" });
      if (response.status === 404) return undefined;
      await assertStorageResponse(Promise.resolve(response), "get Azure Blob object");
      return contentFromResponse(response, descriptor);
    },
  };
}

function requiredEnv(env: Record<string, string | undefined>, key: string) {
  const value = env[key]?.trim();
  if (!value) throw new Error(`${key} is required for configured object storage.`);
  return value;
}

function objectUrl(endpoint: string, bucket: string, key: string) {
  return `${trimTrailingSlash(endpoint)}/${encodeURIComponent(bucket)}/${encodeStorageKey(key)}`;
}

function azureBlobUrl(endpoint: string, container: string, key: string, sasToken: string) {
  const sas = sasToken.startsWith("?") ? sasToken : `?${sasToken}`;
  return `${trimTrailingSlash(endpoint)}/${encodeURIComponent(container)}/${encodeStorageKey(key)}${sas}`;
}

function encodeStorageKey(key: string) {
  return key.split("/").map((part) => encodeURIComponent(part)).join("/");
}

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

function bufferBody(body: Buffer): BodyInit {
  const bytes = new Uint8Array(body.byteLength);
  bytes.set(body);
  return bytes.buffer;
}

async function assertStorageResponse(responsePromise: Promise<Response>, operation: string) {
  const response = await responsePromise;
  if (!response.ok) {
    throw new Error(`Object storage ${operation} failed with status ${response.status}.`);
  }
}

async function contentFromResponse(
  response: Response,
  descriptor: ObjectStorageDescriptor
): Promise<RuntimeFileContent> {
  return createRuntimeFileContentFromBytes({
    fileId: descriptor.fileId,
    activityId: "external",
    originalFilename: descriptor.originalFilename,
    storageProvider: descriptor.storageProvider,
    storageBucket: descriptor.storageBucket,
    storageKey: descriptor.storageKey,
    mimeType: descriptor.mimeType,
    contentBytes: await response.arrayBuffer(),
    createdAt: descriptor.createdAt,
  });
}

function s3SignedHeaders(input: {
  method: "GET" | "PUT";
  url: string;
  body: Buffer;
  contentType: string;
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
}) {
  const now = new Date();
  const amzDate = toAmzDate(now);
  const dateStamp = amzDate.slice(0, 8);
  const url = new URL(input.url);
  const payloadHash = createHash("sha256").update(input.body).digest("hex");
  const headers: Record<string, string> = {
    host: url.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (input.method === "PUT") {
    headers["content-type"] = input.contentType;
  }
  const signedHeaderNames = Object.keys(headers).sort();
  const canonicalHeaders = signedHeaderNames
    .map((name) => `${name}:${headers[name].trim()}\n`)
    .join("");
  const canonicalRequest = [
    input.method,
    url.pathname,
    url.searchParams.toString(),
    canonicalHeaders,
    signedHeaderNames.join(";"),
    payloadHash,
  ].join("\n");
  const credentialScope = `${dateStamp}/${input.region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    createHash("sha256").update(canonicalRequest).digest("hex"),
  ].join("\n");
  const signingKey = s3SigningKey(input.secretAccessKey, dateStamp, input.region);
  const signature = createHmac("sha256", signingKey).update(stringToSign).digest("hex");
  headers.authorization =
    `AWS4-HMAC-SHA256 Credential=${input.accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaderNames.join(";")}, Signature=${signature}`;
  return headers;
}

function s3SigningKey(secretAccessKey: string, dateStamp: string, region: string) {
  const dateKey = createHmac("sha256", `AWS4${secretAccessKey}`).update(dateStamp).digest();
  const regionKey = createHmac("sha256", dateKey).update(region).digest();
  const serviceKey = createHmac("sha256", regionKey).update("s3").digest();
  return createHmac("sha256", serviceKey).update("aws4_request").digest();
}

function toAmzDate(date: Date) {
  return date.toISOString().replace(/[:-]|\.\d{3}/g, "");
}
