import { spawn } from "node:child_process";

function runGit(args: string[], cwd: string): Promise<boolean> {
  return new Promise((resolve) => {
    spawn("git", args, { cwd, stdio: "ignore" })
      .on("error", () => resolve(false))
      .on("close", (code) => resolve(code === 0));
  });
}

export async function initGitRepository(projectPath: string): Promise<boolean> {
  if (!(await runGit(["--version"], projectPath))) {
    console.log("\nGit is not installed. Skipping git init.");
    return false;
  }

  if (await runGit(["rev-parse", "--is-inside-work-tree"], projectPath)) {
    console.log("\nAlready inside a git repository. Skipping git init.");
    return false;
  }

  console.log("\nInitializing git repository...");

  if (!(await runGit(["init"], projectPath))) {
    console.log("Could not run git init. Skipping.");
    return false;
  }

  const committed =
    (await runGit(["add", "-A"], projectPath)) &&
    (await runGit(
      ["commit", "-m", "Initial commit from Backloom"],
      projectPath
    ));

  if (!committed) {
    console.log(
      "Created a git repository, but the initial commit failed.\n" +
        'Set your identity with "git config --global user.name" and "user.email", then commit manually.'
    );
  }

  return true;
}
