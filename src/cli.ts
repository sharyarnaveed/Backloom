import { getProjectConfig } from "./prompts/project-prompts.js";
import { generateProject } from "./generator/project-generator.js";
import packageJson from "../package.json" with { type: "json" };
import { parseArguments } from "./utils/arguments.js";
import { detectPackageManager } from "./utils/packagemanager.js";
import { confirm } from "@inquirer/prompts";
import { getNextSteps } from "./utils/next-steps.js";
import pc from "picocolors";
const command = process.argv[2];
const cliArgs = process.argv.slice(3);

function getHelpText(): string {
  return `
Backloom v${packageJson.version}
Production-ready backend project generator

Usage:
  backloom init [project-name | .] [options]
  backloom [global options]

Commands:
  init                     Create a new backend project

Init options:
  --framework <name>       express | fastify | nestjs
  --language <name>        typescript | javascript
  --database <name>        postgresql | none
  --orm <name>             prisma | none
  --package-manager <name> npm | pnpm | yarn | bun (alias: --pm, default: auto-detected)
  --skip-install           Skip installing dependencies
  --git / --no-git         Run git init + initial commit (default: on)
  -y, --yes                Skip prompts and confirmation, use defaults for anything not given
  Any option you leave out will be asked interactively.
  Options accept both "--flag value" and "--flag=value".

Global options:
  -h, --help               Show this help
  -v, --version            Show the installed version

Examples:
  backloom init
  backloom init my-api
  backloom init .              (scaffold into the current, empty folder)
  backloom init my-api --framework express --language typescript
  backloom init my-api --framework=fastify --database=postgresql --orm=prisma
`;
}

async function main() {
  if (command === "--help" || command === "-h") {
    console.log(getHelpText());
    return;
  }

  if (command === "--version" || command === "-v") {
    console.log(packageJson.version);
    return;
  }

  if (command !== "init") {
    console.error("\nUsage: backloom init [project-name]");
    console.error('Run "backloom --help" to see all options.');
    process.exit(1);
  }

  console.log(
    pc.bold(pc.cyan("Backloom")) + pc.dim(` v${packageJson.version}`) + "\n"
  );

  const args = parseArguments(cliArgs);
  const config = await getProjectConfig(
    args.projectName,
    args.framework,
    args.language,
    args.database,
    args.orm,
    args.yes
  );

  const packageManager = args.packageManager ?? detectPackageManager();
  const useGit = args.git ?? true;
  console.log(`\n${pc.bold("Your configuration:")}`);
  console.log(
    `  Project:         ${pc.cyan(config.projectName)}${
      config.useCurrentDirectory ? pc.dim(" (current folder)") : ""
    }`
  );
  console.log(`  Framework:       ${pc.cyan(config.framework)}`);
  console.log(`  Language:        ${pc.cyan(config.language)}`);
  console.log(`  Database:        ${pc.cyan(config.database)}`);
  console.log(`  ORM:             ${pc.cyan(config.orm)}`);
  console.log(`  Package manager: ${pc.cyan(packageManager)}`);
  console.log(`  Git:             ${pc.cyan(useGit ? "yes" : "no")}`);
  console.log(`  Skip install:    ${pc.cyan(args.skipInstall ? "yes" : "no")}`);

  if (!args.yes) {
    const shouldContinue = await confirm({
      message: "Continue?",
      default: true,
    });

    if (!shouldContinue) {
      console.log(pc.yellow("\nCancelled. No files were created."));
      return;
    }
  }

  await generateProject(config, {
    skipInstall: args.skipInstall,
    packageManager,
    git: useGit,
  });
  console.log(pc.green(pc.bold("\nProject created successfully!")));
  console.log(`\n${pc.bold("Next steps:")}`);
  for (const step of getNextSteps(config, {
    packageManager,
    skipInstall: args.skipInstall,
  })) {
    console.log(`  ${step.startsWith("#") ? pc.dim(step) : pc.cyan(step)}`);
  }
}

main().catch((error) => {
  console.error(pc.red(`\n${error.message}`));
  process.exit(1);
});
