import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import test from "node:test";

const execFileAsync = promisify(execFile);

test("help output succeeds", async () => {
  const { stdout } = await execFileAsync(process.execPath, ["dist/src/index.js", "--help"], {
    cwd: process.cwd(),
  });

  assert.match(stdout, /json-toolkit format <file>/);
});
