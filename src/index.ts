#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [, , command, ...args] = process.argv;

export function getHelpText() {
  return `json-toolkit format <file>
json-toolkit validate <file>
json-toolkit diff <left> <right>`;
}

function printHelp() {
  console.log(getHelpText());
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

export async function runCommand(selectedCommand?: string, selectedArgs: string[] = []) {
  const activeCommand = selectedCommand;

  if (!activeCommand || activeCommand === "help" || activeCommand === "--help") {
    printHelp();
    return;
  }

  if (activeCommand === "format") {
    const filePath = selectedArgs[0];

    if (!filePath) {
      throw new Error("format requires a file path");
    }

    const value = await parseJsonFile(filePath);
    console.log(JSON.stringify(value, null, 2));
    return;
  }

  if (activeCommand === "validate") {
    const filePath = selectedArgs[0];

    if (!filePath) {
      throw new Error("validate requires a file path");
    }

    await parseJsonFile(filePath);
    console.log("Valid JSON");
    return;
  }

  if (activeCommand === "diff") {
    const [leftPath, rightPath] = selectedArgs;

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

  throw new Error(`Unknown command: ${activeCommand}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  runCommand(command, args).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "Unexpected CLI failure";
    console.error(message);
    process.exit(1);
  });
}
