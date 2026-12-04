import { spawn } from "node:child_process";

export function installpackage(projectPath: string) {
  return new Promise<void>((resolve, reject) => {
    const npm = process.platform === "win32" ? "npm.cmd" : "npm";

    spawn(npm, ["install"], { cwd: projectPath, stdio: "inherit" })
      .on("error", (error) => {
        reject(new Error(`Could not run npm install: ${error.message}`));
      })
      .on("close", (code) => {
        code === 0 ? resolve() : reject(new Error("npm install failed."));
      });
  });
}