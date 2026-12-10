import { parseArgs } from "node:util";

import type {
  Database,
  Framework,
  Language,
  ORM,
  PackageManager,
} from "../config/types.js";
import { CLIError } from "./errors.js";

export interface CLIArguments {
  projectName?: string;
  framework?: Framework;
  language?: Language;
  database?: Database;
  orm?: ORM;
  yes?: boolean;
  skipInstall?: boolean;
  packageManager?: PackageManager;
  git?: boolean;
}

const FRAMEWORKS = ["express", "fastify", "nestjs"] as const;
const LANGUAGES = ["typescript", "javascript"] as const;
const DATABASES = ["postgresql", "none"] as const;
const ORMS = ["prisma", "none"] as const;
const PACKAGE_MANAGERS = ["npm", "pnpm", "yarn", "bun"] as const;

const OPTIONS = {
  framework: { type: "string" },
  language: { type: "string" },
  database: { type: "string" },
  orm: { type: "string" },
  "package-manager": { type: "string" },
  pm: { type: "string" },
  yes: { type: "boolean", short: "y" },
  "skip-install": { type: "boolean" },
  // Only here so "--no-install" works (allowNegative turns it into install: false).
  install: { type: "boolean" },
  git: { type: "boolean" },
} as const;

function pickOne<T extends string>(
  value: string | undefined,
  allowed: readonly T[],
  errorMessage: string
): T | undefined {
  if (value === undefined) return undefined;
  if (!(allowed as readonly string[]).includes(value)) {
    throw new CLIError(errorMessage);
  }
  return value as T;
}

// Turn Node's parseArgs errors into our own short, friendly messages.
function toCLIError(error: unknown): unknown {
  if (!(error instanceof Error) || !("code" in error)) return error;

  const flag = error.message.match(/'(-{1,2}[\w-]+)/)?.[1];

  if (error.code === "ERR_PARSE_ARGS_UNKNOWN_OPTION") {
    return new CLIError(`Unknown option: ${flag}`);
  }

  if (error.code === "ERR_PARSE_ARGS_INVALID_OPTION_VALUE") {
    if (error.message.includes("does not take an argument")) {
      return new CLIError(`${flag} does not take a value.`);
    }
    return new CLIError(`Missing value for ${flag}.`);
  }

  return error;
}

export function parseArguments(args: string[]): CLIArguments {
  let parsed;
  try {
    parsed = parseArgs({
      args,
      options: OPTIONS,
      allowPositionals: true,
      allowNegative: true,
      strict: true,
    });
  } catch (error) {
    throw toCLIError(error);
  }

  const { values, positionals } = parsed;

  if (positionals.length > 1) {
    throw new CLIError(`Unexpected argument: ${positionals[1]}`);
  }

  const result: CLIArguments = {
    projectName: positionals[0],
    framework: pickOne(
      values.framework,
      FRAMEWORKS,
      "Framework must be either express, fastify, or nestjs."
    ),
    language: pickOne(
      values.language,
      LANGUAGES,
      "Language must be either javascript or typescript."
    ),
    database: pickOne(
      values.database,
      DATABASES,
      "Database must be either postgresql or none."
    ),
    orm: pickOne(values.orm, ORMS, "ORM must be either prisma or none."),
    packageManager: pickOne(
      values["package-manager"] ?? values.pm,
      PACKAGE_MANAGERS,
      "Package manager must be either npm, pnpm, yarn, or bun."
    ),
    yes: values.yes,
    skipInstall:
      values["skip-install"] || values.install === false ? true : undefined,
    git: values.git,
  };

  if (result.orm === "prisma" && result.database === "none") {
    throw new CLIError(
      'Prisma needs a database. Use "--database postgresql" or "--orm none".'
    );
  }

  return result;
}
