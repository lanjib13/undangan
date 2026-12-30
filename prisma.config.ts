import { existsSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "prisma/config";

for (const filename of [".env.local", ".env"]) {
  const fullPath = path.resolve(process.cwd(), filename);
  if (existsSync(fullPath)) {
    process.loadEnvFile(fullPath);
  }
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
});
