export type Framework = "express" | "fastify" | "nestjs";

export type Language = "typescript" | "javascript";

export type Database = "postgresql" | "none";

export type ORM = "prisma" | "none";

export interface ProjectConfig {
  projectName: string;
  framework: Framework;
  language: Language;
  database: Database;
  orm: ORM;
  /** True when the user passed "." — scaffold into process.cwd() */
  useCurrentDirectory?: boolean;
}
export type PackageManager = "npm" | "pnpm" | "yarn" | "bun";
