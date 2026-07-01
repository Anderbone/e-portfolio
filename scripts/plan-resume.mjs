#!/usr/bin/env node

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const statePath = join(process.cwd(), "doc/plan/STATE.md");

if (!existsSync(statePath)) {
  console.error("Missing doc/plan/STATE.md");
  process.exit(1);
}

const state = readFileSync(statePath, "utf8");
const field = (name) =>
  state.match(new RegExp(`^${name}: (.+)$`, "m"))?.[1] ?? "unknown";

const currentSlice = field("current_slice");
const nextCommand = field("next_command");
const nextSlicePath =
  currentSlice !== "none" && currentSlice !== "unknown"
    ? `doc/plan/slices/${currentSlice}.md`
    : nextCommand.match(/doc\/plan\/slices\/\S+\.md/)?.[0] ?? "unknown";

console.log("# Continue\n");
console.log(`status: ${field("status")}`);
console.log(`current_slice: ${currentSlice}`);
console.log(`last_completed_slice: ${field("last_completed_slice")}`);
console.log(`next_command: ${nextCommand}`);
console.log(`slice_path: ${nextSlicePath}`);
console.log("\n# Resume prompt\n");
console.log(
  [
    "Continue the e-portfolio platform build from the plan harness.",
    "Read doc/plan/STATE.md first.",
    `Execute ${nextSlicePath}.`,
    "Run pnpm validate before handoff.",
    "Update doc/plan/STATE.md with the completed slice and next command.",
  ].join(" "),
);
