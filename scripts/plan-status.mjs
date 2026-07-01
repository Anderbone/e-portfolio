#!/usr/bin/env node

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const statePath = join(root, "doc/plan/STATE.md");
const slicesPath = join(root, "doc/plan/slices");

if (!existsSync(statePath)) {
  console.error("Missing doc/plan/STATE.md");
  process.exit(1);
}

const state = readFileSync(statePath, "utf8").trim();
const field = (name) =>
  state.match(new RegExp(`^${name}: (.+)$`, "m"))?.[1] ?? "unknown";

console.log("# Resume\n");
console.log(`status: ${field("status")}`);
console.log(`current_slice: ${field("current_slice")}`);
console.log(`last_completed_slice: ${field("last_completed_slice")}`);
console.log(`next_command: ${field("next_command")}`);

console.log("\n# Plan Status\n");
console.log(state);

if (existsSync(slicesPath)) {
  const slices = readdirSync(slicesPath)
    .filter((file) => file.endsWith(".md"))
    .sort();

  console.log("\n# Slices\n");
  for (const slice of slices) {
    console.log(`- ${slice}`);
  }
}
