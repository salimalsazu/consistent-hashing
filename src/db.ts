import { PrismaClient } from "@prisma/client";
import { ConsistentHashRing } from "./shardRing.js";

const SHARDS = {
  "shard-a": process.env.DATABASE_URL_SHARD_A!,
  "shard-b": process.env.DATABASE_URL_SHARD_B!,
  "shard-c": process.env.DATABASE_URL_SHARD_C!,
} as const;

export const prismaByShard: Record<string, PrismaClient> = {
  "shard-a": new PrismaClient({
    datasources: { db: { url: SHARDS["shard-a"] } },
  }),
  "shard-b": new PrismaClient({
    datasources: { db: { url: SHARDS["shard-b"] } },
  }),
  "shard-c": new PrismaClient({
    datasources: { db: { url: SHARDS["shard-c"] } },
  }),
};

export const ring = new ConsistentHashRing(200);
ring.addNode("shard-a");
ring.addNode("shard-b");
ring.addNode("shard-c");

export function getPrismaForUser(userId: string): {
  shard: string;
  prisma: PrismaClient;
} {
  const shard = ring.getNode(userId);
  return { shard, prisma: prismaByShard[shard] };
}

export async function getAllUsers(): Promise<any[]> {
  const shards = Object.keys(SHARDS);

  const usersByShard = await Promise.all(
    shards.map(async (shard) => {
      const prisma = prismaByShard[shard];
      return prisma.user.findMany();
    })
  );

  return usersByShard.flat();
}

export async function shutdownPrisma() {
  await Promise.all(Object.values(prismaByShard).map((p) => p.$disconnect()));
}
