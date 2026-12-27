import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
const result = spawnSync(process.execPath, [resolve("node_modules/next/dist/bin/next"), "build"], {
  stdio: "inherit",
  env: { ...process.env, PAGES_BUILD: "1", NEXT_PUBLIC_BASE_PATH: process.env.NEXT_PUBLIC_BASE_PATH || "/pianpang-studio" },
});
process.exit(result.status ?? 1);
