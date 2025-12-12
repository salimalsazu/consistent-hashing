import "dotenv/config";
import express from "express";
import { getAllUsers, getPrismaForUser, shutdownPrisma } from "./db.js";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/users", async (req, res) => {
  try {
    const { id, email, name } = req.body as {
      id: string;
      email: string;
      name?: string;
    };

    if (!id || !email)
      return res.status(400).json({ error: "id and email are required" });

    const { shard, prisma } = getPrismaForUser(id);

    const user = await prisma.user.create({ data: { id, email, name } });

    res.json({ shard, user });
  } catch (err: any) {
    res.status(500).json({ error: err?.message ?? "Unknown error" });
  }
});

app.get("/users", async (_req, res) => {
  try {
    const allUsers = await getAllUsers();
    res.json({ allUsers });
  } catch (err: any) {
    res.status(500).json({ error: err?.message ?? "Unknown error" });
  }
});

app.get("/users/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const { shard, prisma } = getPrismaForUser(id);

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ shard, error: "Not found" });

    res.json({ shard, user });
  } catch (err: any) {
    res.status(500).json({ error: err?.message ?? "Unknown error" });
  }
});

const port = Number(process.env.PORT ?? 3000);
const server = app.listen(port, () =>
  console.log(`Server listening on http://localhost:${port}`)
);

async function gracefulShutdown() {
  console.log("Shutting down...");
  server.close(async () => {
    await shutdownPrisma();
    process.exit(0);
  });
}

process.on("SIGINT", gracefulShutdown);
process.on("SIGTERM", gracefulShutdown);
