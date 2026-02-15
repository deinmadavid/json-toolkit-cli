#!/usr/bin/env node

const command = process.argv[2];

if (!command || command === "help" || command === "--help") {
  console.log("json-toolkit format <file>");
  process.exit(0);
}

if (command === "format") {
  console.log("Formatter implementation lands in the next commit.");
  process.exit(0);
}

console.error(`Unknown command: ${command}`);
process.exit(1);
