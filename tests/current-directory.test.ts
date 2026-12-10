import { test } from "node:test";
import assert from "node:assert";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";

import { removeEntriesExcept } from "../src/utils/filesystem.js";
import { generateProject } from "../src/generator/project-generator.js";
import { getProjectConfig } from "../src/prompts/project-prompts.js";
import type { ProjectConfig } from "../src/config/types.js";

const config: ProjectConfig = {
  projectName: "here-api",
  useCurrentDirectory: true,
  framework: "express",
  language: "typescript",
  database: "none",
  orm: "none",
};

async function inTempDirectory(
  run: (directory: string) => Promise<void>
): Promise<void> {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "backend-cli-"));
  const originalCwd = process.cwd();

  try {
    process.chdir(directory);
    await run(directory);
  } finally {
    process.chdir(originalCwd);
    await fs.rm(directory, { recursive: true, force: true });
  }
}

async function inNamedTempDirectory(
  name: string,
  run: () => Promise<void>
): Promise<void> {
  await inTempDirectory(async (parent) => {
    const directory = path.join(parent, name);
    await fs.mkdir(directory);
    process.chdir(directory);
    await run();
  });
}

test('getProjectConfig turns "." into the current folder name', async () => {
  await inNamedTempDirectory("my-api", async () => {
    const result = await getProjectConfig(
      ".",
      "express",
      "typescript",
      "none",
      "none",
      true
    );

    assert.strictEqual(result.projectName, "my-api");
    assert.strictEqual(result.useCurrentDirectory, true);
  });
});

test("getProjectConfig does not set useCurrentDirectory for a normal name", async () => {
  const result = await getProjectConfig(
    "my-api",
    "express",
    "typescript",
    "none",
    "none",
    true
  );

  assert.strictEqual(result.projectName, "my-api");
  assert.strictEqual(result.useCurrentDirectory, false);
});

test('getProjectConfig rejects "." when the folder name is not a valid project name', async () => {
  await inNamedTempDirectory("Bad_Name", async () => {
    await assert.rejects(
      getProjectConfig(".", "express", "typescript", "none", "none", true),
      /current folder name "Bad_Name" can't be used/
    );
  });
});

test("removeEntriesExcept keeps listed entries and removes the rest", async () => {
  await inTempDirectory(async (directory) => {
    await fs.mkdir(path.join(directory, ".git"));
    await fs.mkdir(path.join(directory, "src"));
    await fs.writeFile(path.join(directory, "package.json"), "{}");

    await removeEntriesExcept(directory, [".git"]);

    assert.deepStrictEqual(await fs.readdir(directory), [".git"]);
  });
});

test('generateProject scaffolds into an empty current folder for "."', async () => {
  await inTempDirectory(async (directory) => {
    await fs.mkdir(path.join(directory, ".git"));

    await generateProject(config, { skipInstall: true, git: false });

    const packageJson = await fs.readFile(
      path.join(directory, "package.json"),
      "utf8"
    );
    assert.ok(packageJson.includes('"name": "here-api"'));
    // Files land in the folder itself, not in a subfolder
    await assert.rejects(fs.stat(path.join(directory, "here-api")));
    // Pre-existing .git is left alone
    assert.ok((await fs.stat(path.join(directory, ".git"))).isDirectory());
  });
});

test('generateProject refuses a non-empty current folder for "." and touches nothing', async () => {
  await inTempDirectory(async (directory) => {
    await fs.writeFile(path.join(directory, "notes.txt"), "keep me");

    await assert.rejects(
      generateProject(config, { skipInstall: true, git: false }),
      /not empty \(found: notes\.txt\)/
    );

    assert.deepStrictEqual(await fs.readdir(directory), ["notes.txt"]);
    assert.strictEqual(
      await fs.readFile(path.join(directory, "notes.txt"), "utf8"),
      "keep me"
    );
  });
});
