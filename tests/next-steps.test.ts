import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { getNextSteps } from "../src/utils/next-steps.js";
import type { ProjectConfig } from "../src/config/types.js";

const base: ProjectConfig = {
  projectName: "my-api",
  framework: "express",
  language: "typescript",
  database: "none",
  orm: "none",
};

describe("getNextSteps", () => {
  it("should only cd and run dev for a plain project", () => {
    assert.deepEqual(getNextSteps(base, { packageManager: "npm" }), [
      "cd my-api",
      "npm run dev",
    ]);
  });

  it("should not cd when scaffolding into the current folder", () => {
    assert.deepEqual(
      getNextSteps(
        { ...base, useCurrentDirectory: true },
        { packageManager: "npm" }
      ),
      ["npm run dev"]
    );
  });

  it("should add install when install was skipped", () => {
    const steps = getNextSteps(base, {
      packageManager: "pnpm",
      skipInstall: true,
    });
    assert.ok(steps.includes("pnpm install"));
  });

  it("should tell the user to copy .env.example for postgresql", () => {
    const steps = getNextSteps(
      { ...base, database: "postgresql" },
      { packageManager: "npm" }
    );
    assert.ok(steps.some((s) => s.startsWith("cp .env.example .env")));
  });

  it("should use the right exec command for prisma migrate", () => {
    const config: ProjectConfig = {
      ...base,
      database: "postgresql",
      orm: "prisma",
    };
    assert.ok(
      getNextSteps(config, { packageManager: "npm" }).includes(
        "npx prisma migrate dev --name init"
      )
    );
    assert.ok(
      getNextSteps(config, { packageManager: "pnpm" }).includes(
        "pnpm exec prisma migrate dev --name init"
      )
    );
  });

  it("should always end with run dev", () => {
    const steps = getNextSteps(
      { ...base, database: "postgresql", orm: "prisma" },
      { packageManager: "bun", skipInstall: true }
    );
    assert.equal(steps.at(-1), "bun run dev");
  });
});
