#!/usr/bin/env node

import { spawn } from "node:child_process";

const apiPort = Number(
  process.env.API_SMOKE_PORT ?? 4800 + Math.floor(Math.random() * 300),
);
const webPort = Number(process.env.WEB_PROXY_SMOKE_PORT ?? apiPort + 400);
const api = spawn("node", ["app/api/dist/app/api/src/index.js"], {
  env: {
    ...process.env,
    API_LISTEN: "1",
    API_PORT: String(apiPort),
    DATABASE_URL: "",
  },
  stdio: ["ignore", "pipe", "pipe"],
});
const web = spawn(
  "pnpm",
  [
    "exec",
    "vite",
    "--host",
    "127.0.0.1",
    "--port",
    String(webPort),
    "--strictPort",
  ],
  {
    cwd: "app/web",
    env: { ...process.env, WEB_API_TARGET: `http://127.0.0.1:${apiPort}` },
    stdio: ["ignore", "pipe", "pipe"],
  },
);

try {
  const response = await waitForJson(
    `http://127.0.0.1:${webPort}/api/v1/health`,
  );
  if (response.ok !== true) {
    throw new Error("Dev proxy health check returned an unexpected payload.");
  }

  console.log("Dev proxy smoke: web /api proxy reached the API server.");
} finally {
  api.kill("SIGTERM");
  web.kill("SIGTERM");
}

async function waitForJson(url) {
  const deadline = Date.now() + 20_000;
  let lastError;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
      lastError = new Error(`${url} returned ${response.status}`);
    } catch (error) {
      lastError = error;
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw lastError ?? new Error("Dev proxy did not start.");
}
