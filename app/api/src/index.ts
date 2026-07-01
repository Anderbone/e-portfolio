import { createServer } from "node:http";
import type { IncomingHttpHeaders } from "node:http";
import { Readable } from "node:stream";
import { Hono } from "hono";
import { createApiV1 } from "./api-v1.js";

export const app = new Hono();

app.route("/api/v1", createApiV1());

if (process.env.API_LISTEN === "1") {
  const port = Number(process.env.API_PORT ?? 4311);
  createServer(async (req, res) => {
    try {
      const method = req.method ?? "GET";
      const response = await app.fetch(
        new Request(
          `http://${req.headers.host ?? `127.0.0.1:${port}`}${req.url ?? "/"}`,
          {
            method,
            headers: requestHeaders(req.headers),
            body:
              method === "GET" || method === "HEAD"
                ? undefined
                : (Readable.toWeb(req) as ReadableStream),
            // Node fetch requires this for streamed request bodies.
            duplex: "half",
          } as RequestInit & { duplex: "half" },
        ),
      );

      res.writeHead(response.status, Object.fromEntries(response.headers));
      if (!response.body) {
        res.end();
        return;
      }

      for await (const chunk of response.body) {
        res.write(chunk);
      }
      res.end();
    } catch (error) {
      res.statusCode = 500;
      res.end(error instanceof Error ? error.message : "API server error");
    }
  }).listen(port, "127.0.0.1", () => {
    console.log(`API listening on http://127.0.0.1:${port}`);
  });
}

function requestHeaders(headers: IncomingHttpHeaders) {
  const result = new Headers();

  for (const [key, value] of Object.entries(headers)) {
    if (Array.isArray(value)) {
      for (const item of value) result.append(key, item);
    } else if (value !== undefined) {
      result.set(key, value);
    }
  }

  return result;
}

export default app;
