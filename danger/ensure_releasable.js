import { execFile } from "child_process";

schedule((resolve) => {
  execFile(
    "node",
    [".github/scripts/version-packages.mjs"],
    (error, stdout, stderr) => {
      if (error) {
        fail(stderr.trim());
      }
      resolve();
    }
  );
});
