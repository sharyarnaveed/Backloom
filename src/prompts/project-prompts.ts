import { input, select } from "@inquirer/prompts";
import type {
  Framework,
  Language,
  ProjectConfig,
  Database,
  ORM,
} from "../config/types.js";
import { CLIError } from "../utils/errors.js";
import { validationprojectname } from "../utils/validation.js";
import path from "node:path";
export async function getProjectConfig(
  initialProjectName?: string,
  initialFramework?: Framework,
  initialLanguage?: Language,
  initialDatabase?: Database,
  initialORM?: ORM,
  skipPrompts = false
): Promise<ProjectConfig> {
  const rawName =
    initialProjectName ??
    (skipPrompts
      ? "my-backend"
      : await input({
          message:
            'What is the name of your project? (use "." for the current folder)',
          validate: (value) =>
            value.trim() === "." || validationprojectname(value),
        }));

  const useCurrentDirectory = rawName.trim() === ".";
  const projectName = useCurrentDirectory
    ? path.basename(process.cwd())
    : rawName;

  const validationResult = validationprojectname(projectName);

  if (validationResult !== true) {
    throw new CLIError(
      useCurrentDirectory
        ? `The current folder name "${projectName}" can't be used as a project name. ${validationResult}`
        : validationResult
    );
  }

  const framework =
    initialFramework ??
    (skipPrompts
      ? "express"
      : await select<Framework>({
          message: "Which framework do you want to use?",
          choices: [
            { name: "Express", value: "express" },
            { name: "Fastify", value: "fastify" },
            { name: "Nest JS", value: "nestjs" },
          ],
        }));

  const language =
    initialLanguage ??
    (skipPrompts
      ? "typescript"
      : await select<Language>({
          message: "Which language do you want to use?",
          choices: [
            { name: "TypeScript", value: "typescript" },
            { name: "JavaScript", value: "javascript" },
          ],
        }));

  let database: Database;

  if (initialDatabase) {
    database = initialDatabase;
  } else if (initialORM === "prisma") {
    console.log("Prisma needs a database, so PostgreSQL was selected.");
    database = "postgresql";
  } else if (skipPrompts) {
    database = "none";
  } else {
    database = await select<Database>({
      message: "Which database do you want to use?",
      choices: [
        { name: "PostgreSQL", value: "postgresql" },
        { name: "None", value: "none" },
      ],
    });
  }

  let orm: ORM;

  if (initialORM) {
    orm = initialORM;
  } else if (database === "none" || skipPrompts) {
    orm = "none";
  } else {
    orm = await select<ORM>({
      message: "Which ORM do you want to use?",
      choices: [
        { name: "Prisma", value: "prisma" },
        { name: "None", value: "none" },
      ],
    });
  }

  return {
    projectName,
    useCurrentDirectory,
    framework,
    language,
    database,
    orm,
  };
}
