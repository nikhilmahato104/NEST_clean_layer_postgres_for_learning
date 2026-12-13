import { config as dotenvConfig } from "dotenv";
import { DataSource } from "typeorm";

/**
 * Used ONLY by the TypeORM CLI (npm run migration:*), not by the running app.
 *
 * Reads .env.<NODE_ENV>, so:
 *   npm run migration:run        -> .env.dev
 *   npm run migration:run:prod   -> .env.prod
 */
const envName = process.env.NODE_ENV || "dev";
dotenvConfig({ path: `.env.${envName}` });

if (!process.env.DATABASE_URL) {
  throw new Error(`DATABASE_URL is missing in .env.${envName}`);
}

export const connectionSource = new DataSource({
  type: "postgres",
  url: process.env.DATABASE_URL,

  // TypeORM models (tables) live in the frameworks layer, not in core.
  entities: ["src/frameworks/postgres/model/*.ts"],
  migrations: ["src/migrations/*.ts"],

  // Never auto-change the schema: every change goes through a migration file.
  synchronize: false,
});
