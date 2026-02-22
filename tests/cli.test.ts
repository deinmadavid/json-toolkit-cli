import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import test from "node:test";

const execFileAsync = promisify(execFile);
const cliPath = "dist/src/index.js";

test("help output succeeds", async () => {
  const { stdout } = await execFileAsync(process.execPath, [cliPath, "--help"], {
    cwd: process.cwd(),
  });

  assert.match(stdout, /json-toolkit format <file>/);
});

test("validate succeeds on valid json", async () => {
  const { stdout } = await execFileAsync(
    process.execPath,
    [cliPath, "validate", "tests/fixtures/valid.json"],
    { cwd: process.cwd() },
  );

  assert.match(stdout, /Valid JSON/);
});

test("diff reports changed fields", async () => {
  const { stdout } = await execFileAsync(
    process.execPath,
    [cliPath, "diff", "tests/fixtures/left.json", "tests/fixtures/right.json"],
    { cwd: process.cwd() },
  );

  assert.match(stdout, /root.status/);
  assert.match(stdout, /root.metrics.users/);
});
