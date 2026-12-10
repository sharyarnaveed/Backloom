import { spawn } from "node:child_process";

export interface GitResult {
  initialized: boolean;
  warning?: string;
}

function runGit(args: string[], cwd: string): Promise<boolean> {
  return new Promise((resolve) => {
    spawn("git", args, { cwd, stdio: "ignore" })
      .on("error", () => resolve(false))
      .on("close", (code) => resolve(code === 0));
  });
}

export async function initGitRepository(
  projectPath: string
): Promise<GitResult> {
  if (!(await runGit(["--version"], projectPath))) {
    return {
      initialized: false,
      warning: "Git is not installed. Skipped git init.",
    };
  }

  if (await runGit(["rev-parse", "--is-inside-work-tree"], projectPath)) {
    return {
      initialized: false,
      warning: "Already inside a git repository. Skipped git init.",
    };
  }

  if (!(await runGit(["init"], projectPath))) {
    return { initialized: false, warning: "Could not run git init. Skipped." };
  }

  const committed =
    (await runGit(["add", "-A"], projectPath)) &&
    (await runGit(
      ["commit", "-m", "Initial commit from Backloom"],
      projectPath
    ));

  if (!committed) {
    return {
      initialized: true,
      warning:
        "Created a git repository, but the initial commit failed.\n" +
        '  Set your identity with "git config --global user.name" and "user.email", then commit manually.',
    };
  }

  return { initialized: true };
}
