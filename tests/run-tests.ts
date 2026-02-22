import { runCliTests } from "./cli.test.js";

runCliTests()
  .then(() => {
    console.log("CLI tests passed");
  })
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
