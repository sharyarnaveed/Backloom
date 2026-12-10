import type { PackageManager, ProjectConfig } from "../config/types.js";

export interface NextStepsOptions {
  packageManager: PackageManager;
  skipInstall?: boolean;
}

// How each package manager runs a binary from node_modules/.bin
const execCommand: Record<PackageManager, string> = {
  npm: "npx",
  pnpm: "pnpm exec",
  yarn: "yarn",
  bun: "bunx",
};

export function getNextSteps(
  config: ProjectConfig,
  options: NextStepsOptions
): string[] {
  const { packageManager, skipInstall } = options;
  const steps: string[] = config.useCurrentDirectory
    ? []
    : [`cd ${config.projectName}`];

  if (skipInstall) {
    steps.push(`${packageManager} install`);
  }

  if (config.database === "postgresql") {
    steps.push("cp .env.example .env   # then set DATABASE_URL");
  }

  if (config.orm === "prisma") {
    steps.push("# add a model to prisma/schema.prisma, then:");
    steps.push(`${execCommand[packageManager]} prisma migrate dev --name init`);
  }

  steps.push(`${packageManager} run dev`);

  return steps;
}
