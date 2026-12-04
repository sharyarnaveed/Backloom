import path from "node:path";
import type { ProjectConfig } from "../config/types.js";
import { copyDirectory, directoryExists } from "../utils/filesystem.js";

/**
 * Returns the add-ons a project needs, based on the user's choices.
 * Order matters: later add-ons overwrite files from earlier ones
 * (e.g. Prisma's health check replaces the plain PostgreSQL one).
 */
export function getSelectedAddons(config: ProjectConfig): string[] {
  const addons: string[] = [];

  if (config.database === "postgresql") {
    addons.push("postgresql");
  }

  if (config.orm === "prisma") {
    addons.push("prisma");
  }

  return addons;
}

/**
 * Copies each selected add-on on top of the generated project.
 * Add-ons live in templates/addons/<addon>/<framework>/<language>/.
 */
export async function applyAddons(
  templatesRoot: string,
  config: ProjectConfig,
  projectPath: string
): Promise<void> {
  for (const addon of getSelectedAddons(config)) {
    const addonPath = path.join(
      templatesRoot,
      "addons",
      addon,
      config.framework,
      config.language
    );

    if (await directoryExists(addonPath)) {
      await copyDirectory(addonPath, projectPath);
    }
  }
}
