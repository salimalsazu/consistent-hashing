import "dotenv/config";
import { spawnSync } from "child_process";

const shards = [
  process.env.DATABASE_URL_SHARD_A,
  process.env.DATABASE_URL_SHARD_B,
  process.env.DATABASE_URL_SHARD_C,
];

for (let i = 0; i < shards.length; i++) {
  const url = shards[i];
  if (!url) {
    console.error(`Missing DATABASE_URL_SHARD_${String.fromCharCode(65 + i)} in .env`);
    process.exit(1);
  }

  console.log(`\n==> Migrating shard ${i + 1}\n`);

  // IMPORTANT: shell:true fixes Windows/GitBash spawning of .cmd executables
  const r = spawnSync(
    "yarn",
    ["-s", "prisma", "migrate", "deploy", "--schema", "prisma/schema.prisma"],
    {
      stdio: "inherit",
      shell: true,
      env: { ...process.env, DATABASE_URL: url },
    }
  );

  if (r.status !== 0) process.exit(r.status ?? 1);
}
