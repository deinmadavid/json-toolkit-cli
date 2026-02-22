#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";

const [, , command, ...args] = process.argv;

function printHelp() {
  console.log(`json-toolkit format <file>
json-toolkit validate <file>
json-toolkit diff <left> <right>`);
}

async function parseJsonFile(filePath: string) {
  const absolutePath = path.resolve(process.cwd(), filePath);
  const raw = await readFile(absolutePath, "utf8");

  return JSON.parse(raw);
}

function collectDiff(left: unknown, right: unknown, trail = "root"): string[] {
  if (JSON.stringify(left) === JSON.stringify(right)) {
    return [];
  }

  if (
    left &&
    right &&
    typeof left === "object" &&
    typeof right === "object" &&
    !Array.isArray(left) &&
    !Array.isArray(right)
  ) {
    const leftRecord = left as Record<string, unknown>;
    const rightRecord = right as Record<string, unknown>;
    const keys = new Set([...Object.keys(leftRecord), ...Object.keys(rightRecord)]);

    return [...keys].flatMap((key) =>
      collectDiff(leftRecord[key], rightRecord[key], `${trail}.${key}`),
    );
  }

  return [`${trail}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`];
}

async function run() {
  if (!command || command === "help" || command === "--help") {
    printHelp();
    return;
  }

  if (command === "format") {
    const filePath = args[0];

    if (!filePath) {
      throw new Error("format requires a file path");
    }

    const value = await parseJsonFile(filePath);
    console.log(JSON.stringify(value, null, 2));
    return;
  }

  if (command === "validate") {
    const filePath = args[0];

    if (!filePath) {
      throw new Error("validate requires a file path");
    }

    await parseJsonFile(filePath);
    console.log("Valid JSON");
    return;
  }

  if (command === "diff") {
    const [leftPath, rightPath] = args;

    if (!leftPath || !rightPath) {
      throw new Error("diff requires two file paths");
    }

    const [left, right] = await Promise.all([
      parseJsonFile(leftPath),
      parseJsonFile(rightPath),
    ]);
    const lines = collectDiff(left, right);

    if (lines.length === 0) {
      console.log("No differences");
      return;
    }

    console.log(lines.join("\n"));
    return;
  }

  throw new Error(`Unknown command: ${command}`);
}

run().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unexpected CLI failure";
  console.error(message);
  process.exit(1);
});
