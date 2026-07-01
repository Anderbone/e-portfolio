#!/usr/bin/env node

import { execFileSync } from "node:child_process";

const output = execFileSync("node", ["scripts/plan-status.mjs"], {
  encoding: "utf8",
});
const resumeOutput = execFileSync("node", ["scripts/plan-resume.mjs"], {
  encoding: "utf8",
});

for (const text of [
  "# Resume",
  "status:",
  "current_slice:",
  "last_completed_slice:",
  "next_command:",
  "# Plan Status",
  "# Slices",
]) {
  if (!output.includes(text)) {
    throw new Error(`Plan status smoke missing ${text}.`);
  }
}

for (const text of [
  "# Continue",
  "status:",
  "current_slice:",
  "last_completed_slice:",
  "next_command:",
  "slice_path:",
  "# Resume prompt",
  "Run pnpm validate before handoff.",
]) {
  if (!resumeOutput.includes(text)) {
    throw new Error(`Plan resume smoke missing ${text}.`);
  }
}

console.log("Plan status smoke: resume summary present.");
