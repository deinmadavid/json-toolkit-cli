import assert from "node:assert/strict";
import { getHelpText, runCommand } from "../src/index.js";

export async function runCliTests() {
  await testHelp();
  await testValidate();
  await testDiff();
}

async function testHelp() {
  assert.match(getHelpText(), /json-toolkit format <file>/);
}

async function testValidate() {
  const messages: string[] = [];
  const originalLog = console.log;

  console.log = (message?: unknown) => {
    messages.push(String(message ?? ""));
  };

  try {
    await runCommand("validate", ["tests/fixtures/valid.json"]);
  } finally {
    console.log = originalLog;
  }

  assert.match(messages.join("\n"), /Valid JSON/);
}

async function testDiff() {
  const messages: string[] = [];
  const originalLog = console.log;

  console.log = (message?: unknown) => {
    messages.push(String(message ?? ""));
  };

  try {
    await runCommand("diff", ["tests/fixtures/left.json", "tests/fixtures/right.json"]);
  } finally {
    console.log = originalLog;
  }

  const output = messages.join("\n");
  assert.match(output, /root.status/);
  assert.match(output, /root.metrics.users/);
}
