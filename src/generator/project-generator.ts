import path from "node:path";
import { fileURLToPath } from "node:url";
import { CLIError } from "../utils/errors.js";
import type { PackageManager, ProjectConfig } from "../config/types.js";
import {
  copyDirectory,
  directoryExists,
  removeDirectory,
  renameGitignore,
  replaceInDirectory,
} from "../utils/filesystem.js";
import { installpackage } from "../utils/packagemanager.js";
import { setupDatabase } from "../database/database-setup.js";
import { setupPrisma } from "../orm/prisma-setup.js";
import { applyAddons } from "./addons.js";
import { initGitRepository } from "../utils/git.js";
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
export interface GenerateOptions {
  skipInstall?: boolean;
  packageManager?: PackageManager;
  git?: boolean;
}
async function resolveTemplatePath(
  config: ProjectConfig
): Promise<string> {
  let directory = currentDirectory;

  while (true) {
    const templatePath = path.resolve(
      directory,
      "templates",
      config.framework,
      config.language
    );

    if (await directoryExists(templatePath)) {
      return templatePath;
    }

    const parentDirectory = path.dirname(directory);

    if (parentDirectory === directory) {
      throw new CLIError(
        `Template not found for ${config.framework} + ${config.language}.`
      );
    }

    directory = parentDirectory;
  }
}

export async function generateProject(
  config: ProjectConfig,
  options: GenerateOptions = {}
): Promise<void> {
  const projectPath = path.resolve(
    process.cwd(),
    config.projectName
  );

  const templatePath = await resolveTemplatePath(config);

  const projectExists = await directoryExists(projectPath);

  if (projectExists) {
    throw new CLIError(
      `Directory "${config.projectName}" already exists.`
    );
  }

  console.log(`\nCreating project in: ${projectPath}`);
  console.log(`Using template: ${templatePath}`);

  try {
    await copyDirectory(templatePath, projectPath);
    await renameGitignore(projectPath);

    // templates/<framework>/<language> -> templates
    const templatesRoot = path.resolve(templatePath, "..", "..");
    await applyAddons(templatesRoot, config, projectPath);

    await replaceInDirectory(
      projectPath,
      "{{PROJECT_NAME}}",
      config.projectName
    );

    await setupDatabase(
      config.database,
      config.language,
      projectPath
    );

    if (config.orm === "prisma") {
      await setupPrisma(
        config.language,
        projectPath
      );
    }

    if (options.skipInstall) {
      console.log("\nSkipping dependency installation.");
    } else {
      const packageManager = options.packageManager ?? "npm";
      console.log(`\nInstalling dependencies with ${packageManager}...`);
      await installpackage(projectPath, packageManager);
    }
  } catch (error) {
    console.error("\nSomething went wrong. Removing the unfinished project folder...");

    try {
      await removeDirectory(projectPath);
    } catch {
      console.error(`Could not remove "${projectPath}". Please delete it manually.`);
    }

    throw error;
  }

  if (options.git) {
    await initGitRepository(projectPath);
  }
}