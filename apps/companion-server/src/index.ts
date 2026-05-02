import path from "node:path";
import { promises as fs } from "node:fs";
import Fastify from "fastify";
import cors from "@fastify/cors";
import { applyPatch, previewPatch } from "@fixma/patch-engine";
import { scanProject } from "@fixma/project-scanner";
import type {
  PatchOperation,
  PatchResult,
  ProjectProfile,
} from "@fixma/shared-types";

const PORT = Number(process.env.FIXMA_PORT ?? 4488);
const HOST = process.env.FIXMA_HOST ?? "127.0.0.1";

// Project root the server operates against. The editor sets this once
// at session start; all subsequent paths are resolved relative to it.
// Defaults to the demo app so a fresh checkout works without config.
const DEFAULT_PROJECT_ROOT = path.resolve(
  process.cwd(),
  process.env.FIXMA_PROJECT_ROOT ??
    path.join(import.meta.dirname ?? __dirname, "..", "..", "demo")
);

let projectRoot = DEFAULT_PROJECT_ROOT;

const app = Fastify({ logger: { level: process.env.LOG_LEVEL ?? "info" } });

await app.register(cors, {
  // The editor runs on a different port in dev — allow any localhost
  // origin. The companion server only binds to 127.0.0.1, so this
  // doesn't expose anything to the network.
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    try {
      const url = new URL(origin);
      const ok =
        url.hostname === "localhost" ||
        url.hostname === "127.0.0.1" ||
        url.hostname === "[::1]";
      cb(null, ok);
    } catch {
      cb(null, false);
    }
  },
});

app.get("/health", async () => ({
  ok: true,
  projectRoot,
}));

app.post<{ Body: { projectRoot?: string } }>(
  "/project/use",
  async (req, reply) => {
    const next = req.body?.projectRoot;
    if (!next) return reply.code(400).send({ error: "projectRoot required" });
    const abs = path.resolve(next);
    try {
      const stat = await fs.stat(abs);
      if (!stat.isDirectory()) {
        return reply.code(400).send({ error: "projectRoot is not a directory" });
      }
    } catch {
      return reply.code(400).send({ error: "projectRoot does not exist" });
    }
    projectRoot = abs;
    return { ok: true, projectRoot };
  }
);

app.get<{ Reply: ProjectProfile | { error: string } }>(
  "/project/scan",
  async (_req, reply) => {
    try {
      const profile = await scanProject(projectRoot);
      return profile;
    } catch (err) {
      reply.code(500);
      return { error: (err as Error).message };
    }
  }
);

app.get<{ Querystring: { file?: string } }>(
  "/project/file",
  async (req, reply) => {
    const file = req.query.file;
    if (!file) return reply.code(400).send({ error: "file required" });
    const abs = path.resolve(projectRoot, file);
    const rel = path.relative(projectRoot, abs);
    if (rel.startsWith("..") || path.isAbsolute(rel)) {
      return reply.code(400).send({ error: "file is outside project root" });
    }
    try {
      const content = await fs.readFile(abs, "utf8");
      return { file, content };
    } catch (err) {
      reply.code(404);
      return { error: (err as Error).message };
    }
  }
);

interface PatchBody {
  op: PatchOperation;
}

app.post<{ Body: PatchBody; Reply: PatchResult | { error: string } }>(
  "/patch/preview",
  async (req, reply) => {
    if (!req.body?.op) return reply.code(400).send({ error: "op required" });
    try {
      return await previewPatch(req.body.op, { projectRoot });
    } catch (err) {
      reply.code(500);
      return { error: (err as Error).message };
    }
  }
);

app.post<{ Body: PatchBody; Reply: PatchResult | { error: string } }>(
  "/patch/apply",
  async (req, reply) => {
    if (!req.body?.op) return reply.code(400).send({ error: "op required" });
    try {
      return await applyPatch(req.body.op, { projectRoot });
    } catch (err) {
      reply.code(500);
      return { error: (err as Error).message };
    }
  }
);

try {
  await app.listen({ port: PORT, host: HOST });
  app.log.info(`Fixma companion server ready at http://${HOST}:${PORT}`);
  app.log.info(`Project root: ${projectRoot}`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
