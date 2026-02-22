import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const cliPath = "dist/src/index.js";

export async function runCliTests() {
  await testHelp();
  await testValidate();
  await testDiff();
}

async function testHelp() {
  const { stdout } = await execFileAsync(process.execPath, [cliPath, "--help"], {
    cwd: process.cwd(),
  });

  assert.match(stdout, /json-toolkit format <file>/);
}

async function testValidate() {
  const { stdout } = await execFileAsync(
    process.execPath,
    [cliPath, "validate", "tests/fixtures/valid.json"],
    { cwd: process.cwd() },
  );

  assert.match(stdout, /Valid JSON/);
}

async function testDiff() {
  const { stdout } = await execFileAsync(
    process.execPath,
    [cliPath, "diff", "tests/fixtures/left.json", "tests/fixtures/right.json"],
    { cwd: process.cwd() },
  );

  assert.match(stdout, /root.status/);
  assert.match(stdout, /root.metrics.users/);
}
