/**
 * End-to-end test: generates every framework × language × database
 * combination, installs its dependencies and checks that it builds.
 *
 * Slow and needs internet (it runs a real `npm install` per project),
 * so it is not part of `npm test`. Run it with: npm run test:e2e
 *
 * TypeScript projects run `npm run build`. JavaScript projects have no
 * build step, so every .js file is syntax-checked with `node --check`.
 */
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import type {
  Database,
  Framework,
  Language,
  ORM,
  ProjectConfig,
} from "../../src/config/types.js";
import { generateProject } from "../../src/generator/project-generator.js";

const frameworks: Framework[] = ["express", "fastify", "nestjs"];
const languages: Language[] = ["typescript", "javascript"];
const dataOptions: { database: Database; orm: ORM }[] = [
  { database: "none", orm: "none" },
  { database: "postgresql", orm: "none" },
  { database: "postgresql", orm: "prisma" },
];

const TEN_MINUTES = 10 * 60 * 1000;

/** Runs a command and resolves with its output; rejects with the output on failure. */
function run(
  command: string,
  args: string[],
  cwd: string,
  env: NodeJS.ProcessEnv = process.env
): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      env,
      shell: process.platform === "win32",
    });
    let output = "";

    child.stdout.on("data", (chunk) => (output += chunk));
    child.stderr.on("data", (chunk) => (output += chunk));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve(output);
      } else {
        reject(
          new Error(
            `"${command} ${args.join(" ")}" failed in ${cwd}:\n${output}`
          )
        );
      }
    });
  });
}

async function findJsFiles(directory: string): Promise<string[]> {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await findJsFiles(fullPath)));
    } else if (entry.name.endsWith(".js")) {
      files.push(fullPath);
    }
  }

  return files;
}

describe("generated projects build", () => {
  let workspace: string;
  const originalCwd = process.cwd();

  before(async () => {
    workspace = await fs.mkdtemp(path.join(os.tmpdir(), "backloom-e2e-"));
    // generateProject creates the project inside the current directory.
    process.chdir(workspace);
  });

  after(async () => {
    process.chdir(originalCwd);
    await fs.rm(workspace, { recursive: true, force: true });
  });

  for (const framework of frameworks) {
    for (const language of languages) {
      for (const { database, orm } of dataOptions) {
        const projectName = [framework, language, database, orm]
          .filter((part) => part !== "none")
          .join("-");

        it(projectName, { timeout: TEN_MINUTES }, async () => {
          const config: ProjectConfig = {
            projectName,
            framework,
            language,
            database,
            orm,
          };
          const projectPath = path.join(workspace, projectName);

          await generateProject(config, { skipInstall: true });

          await run(
            "npm",
            ["install", "--no-audit", "--no-fund", "--loglevel=error"],
            projectPath
          );

          if (language === "typescript") {
            await run("npm", ["run", "build"], projectPath);
            return;
          }

          const jsFiles = await findJsFiles(path.join(projectPath, "src"));
          assert.ok(jsFiles.length > 0, "expected .js files in src/");

          for (const file of jsFiles) {
            await run("node", ["--check", file], projectPath);
          }
        });
      }
    }
  }
});

describe('"backloom init ." scaffolds into the current folder', () => {
  let workspace: string;

  before(async () => {
    workspace = await fs.mkdtemp(path.join(os.tmpdir(), "backloom-e2e-dot-"));
  });

  after(async () => {
    await fs.rm(workspace, { recursive: true, force: true });
  });

  it(
    "runs the real CLI, installs, commits and builds",
    { timeout: TEN_MINUTES },
    async () => {
      // The folder name becomes the project name, so it must be a valid one
      const projectPath = path.join(workspace, "dot-api");
      await fs.mkdir(projectPath);

      const cliEntry = path.resolve(import.meta.dirname, "../../src/index.ts");
      // A fixed identity so the initial commit works on machines and CI without git config
      const env = {
        ...process.env,
        GIT_AUTHOR_NAME: "Backloom E2E",
        GIT_AUTHOR_EMAIL: "e2e@example.com",
        GIT_COMMITTER_NAME: "Backloom E2E",
        GIT_COMMITTER_EMAIL: "e2e@example.com",
        // Plain output, so the "no cd step" check below can't be fooled by color codes
        NO_COLOR: "1",
      };

      const output = await run(
        "node",
        [
          "--import",
          import.meta.resolve("tsx"),
          cliEntry,
          "init",
          ".",
          "--yes",
          "--framework=fastify",
          "--language=typescript",
          "--database=postgresql",
          "--orm=prisma",
          "--package-manager=npm",
        ],
        projectPath,
        env
      );

      // Files land in the folder itself, not in a subfolder
      const entries = await fs.readdir(projectPath);
      assert.ok(
        entries.includes("package.json"),
        "expected package.json in the folder"
      );
      assert.ok(!entries.includes("dot-api"), "should not create a subfolder");

      const packageJson = JSON.parse(
        await fs.readFile(path.join(projectPath, "package.json"), "utf8")
      );
      assert.equal(packageJson.name, "dot-api");

      // Next steps should not tell the user to cd anywhere
      assert.ok(!/^\s*cd /m.test(output), `unexpected cd step in:\n${output}`);

      // Git was initialised in the folder with the initial commit
      const log = await run("git", ["log", "--oneline"], projectPath, env);
      assert.match(log, /Initial commit from Backloom/);

      await run("npm", ["run", "build"], projectPath);
    }
  );
});
