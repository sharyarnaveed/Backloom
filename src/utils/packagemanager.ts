import { spawn } from "node:child_process";
import type { PackageManager } from "../config/types.js";

export function detectPackageManager(
  userAgent = process.env.npm_config_user_agent
): PackageManager {
  // e.g. "pnpm/9.12.0 npm/? node/v22.11.0 linux x64"
  const name = userAgent?.split(" ")[0]?.split("/")[0];

  if (name === "pnpm" || name === "yarn" || name === "bun") {
    return name;
  }

  return "npm";
}

export function installpackage(
  projectPath: string,
  packageManager: PackageManager = "npm"
) {
  return new Promise<void>((resolve, reject) => {
    spawn(packageManager, ["install"], {
      cwd: projectPath,
      stdio: "inherit",
      shell: process.platform === "win32",
    })
      .on("error", (error) => {
        reject(
          new Error(
            `Could not run "${packageManager} install". Is ${packageManager} installed? (${error.message})`
          )
        );
      })
      .on("close", (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`${packageManager} install failed.`));
        }
      });
  });
}
