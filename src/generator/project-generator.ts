import path from "node:path";
import { fileURLToPath } from "node:url";
import { CLIError } from "../utils/errors.js";
import type { PackageManager, ProjectConfig } from "../config/types.js";
import {
  copyDirectory,
  directoryExists,
  listDirectory,
  removeDirectory,
  removeEntriesExcept,
  renameGitignore,
  replaceInDirectory,
} from "../utils/filesystem.js";
import { installpackage } from "../utils/packagemanager.js";
import { setupDatabase } from "../database/database-setup.js";
import { setupPrisma } from "../orm/prisma-setup.js";
import { applyAddons } from "./addons.js";
import { initGitRepository } from "../utils/git.js";
import ora from "ora";
import pc from "picocolors";
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
// Files that may already be in the folder when scaffolding into "."
const ALLOWED_EXISTING_ENTRIES = new Set([".git", ".DS_Store", "Thumbs.db"]);
export interface GenerateOptions {
  skipInstall?: boolean;
  packageManager?: PackageManager;
  git?: boolean;
}
async function resolveTemplatePath(config: ProjectConfig): Promise<string> {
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
  const projectPath = config.useCurrentDirectory
    ? process.cwd()
    : path.resolve(process.cwd(), config.projectName);

  const templatePath = await resolveTemplatePath(config);

  // What was already in the folder, so a failed run only removes what we added
  let existingEntries: string[] = [];

  if (config.useCurrentDirectory) {
    existingEntries = await listDirectory(projectPath);
    const blocking = existingEntries.filter(
      (entry) => !ALLOWED_EXISTING_ENTRIES.has(entry)
    );

    if (blocking.length > 0) {
      const shown = blocking.slice(0, 5).join(", ");
      const more = blocking.length > 5 ? ", ..." : "";
      throw new CLIError(
        `The current folder is not empty (found: ${shown}${more}).\n` +
          'Run Backloom in an empty folder, or use "backloom init <project-name>" to create a new one.'
      );
    }
  } else if (await directoryExists(projectPath)) {
    throw new CLIError(`Directory "${config.projectName}" already exists.`);
  }

  console.log(
    `\nCreating ${pc.cyan(config.projectName)} in ${pc.dim(projectPath)}\n`
  );

  const spinner = ora();

  try {
    spinner.start("Copying template files");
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

    if (config.database === "postgresql") {
      spinner.text = "Setting up PostgreSQL";
    }
    await setupDatabase(config.database, config.language, projectPath);

    if (config.orm === "prisma") {
      spinner.text = "Setting up Prisma";
      await setupPrisma(config.language, projectPath);
    }

    spinner.succeed("Created project files");

    if (options.skipInstall) {
      spinner.info("Skipped installing dependencies");
    } else {
      const packageManager = options.packageManager ?? "npm";
      console.log(
        `\n${pc.cyan("Installing dependencies")} with ${packageManager}...\n`
      );
      await installpackage(projectPath, packageManager);
      console.log();
      spinner.succeed("Installed dependencies");
    }
  } catch (error) {
    if (spinner.isSpinning) {
      spinner.fail("Could not create the project");
    }

    if (config.useCurrentDirectory) {
      console.error(
        pc.red("\nSomething went wrong. Removing the files Backloom created...")
      );

      try {
        await removeEntriesExcept(projectPath, existingEntries);
      } catch {
        console.error(
          pc.red(
            `Could not clean up "${projectPath}". Please remove the new files manually.`
          )
        );
      }
    } else {
      console.error(
        pc.red(
          "\nSomething went wrong. Removing the unfinished project folder..."
        )
      );

      try {
        await removeDirectory(projectPath);
      } catch {
        console.error(
          pc.red(
            `Could not remove "${projectPath}". Please delete it manually.`
          )
        );
      }
    }

    throw error;
  }

  if (options.git) {
    spinner.start("Initializing git repository");
    const result = await initGitRepository(projectPath);

    if (result.warning) {
      spinner.warn(result.warning);
    } else {
      spinner.succeed("Initialized git repository");
    }
  }
}
