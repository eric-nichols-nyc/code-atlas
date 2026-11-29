import "server-only";
import { json, readJson, requireLearner } from "@/server/http";
import {
  isPlaygroundFileId,
  isPlaygroundFileSource,
  isPlaygroundRuntime,
  PLAYGROUND_FILE_BODY_LIMIT,
  PLAYGROUND_TITLE_LIMIT,
} from "../../playground-files/contract";
import {
  createPlaygroundFilesService,
  type PlaygroundFilesService,
} from "./playground-files-service";

type Context = { params: Promise<{ fileId: string }> };

const notFound = () => json({ error: "Saved file not found." }, 404);
const unavailable = () =>
  json(
    { error: "Saved files are temporarily unavailable. Please retry." },
    503,
  );

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function readMutation(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin)
    return json({ error: "This request origin is not allowed." }, 403);
  try {
    return await readJson(request, PLAYGROUND_FILE_BODY_LIMIT);
  } catch (error) {
    if (error instanceof Response) return error;
    throw error;
  }
}

export function createPlaygroundFilesHandlers(
  service: PlaygroundFilesService = createPlaygroundFilesService(),
) {
  return {
    async list(request: Request) {
      const learner = await requireLearner(request);
      if (learner instanceof Response) return learner;
      const params = new URL(request.url).searchParams;
      const runtime = params.get("runtime");
      const cursor = params.get("cursor");
      if (
        !isPlaygroundRuntime(runtime) ||
        (cursor !== null && !isPlaygroundFileId(cursor))
      )
        return json({ error: "Provide a valid Playground and cursor." }, 400);
      try {
        return json(await service.list(learner, runtime, cursor ?? undefined));
      } catch {
        return unavailable();
      }
    },
    async create(request: Request) {
      const learner = await requireLearner(request);
      if (learner instanceof Response) return learner;
      const body = await readMutation(request);
      if (body instanceof Response) return body;
      if (!isObject(body) || Object.keys(body).length !== 4)
        return json({ error: "Provide a valid Playground file." }, 400);
      const { id, runtime, source } = body;
      const title = typeof body.title === "string" ? body.title.trim() : "";
      if (
        !isPlaygroundFileId(id) ||
        !isPlaygroundRuntime(runtime) ||
        !title ||
        title.length > PLAYGROUND_TITLE_LIMIT ||
        title.includes("\0")
      )
        return json(
          { error: "Provide a valid file name and Playground." },
          400,
        );
      if (!isPlaygroundFileSource(source))
        return json({ error: "Provide plain-text source up to 32 KiB." }, 400);
      try {
        return json(
          await service.create(learner, { id, runtime, title, source }),
        );
      } catch {
        return unavailable();
      }
    },
    async read(request: Request, context: Context) {
      const learner = await requireLearner(request);
      if (learner instanceof Response) return learner;
      const { fileId } = await context.params;
      if (!isPlaygroundFileId(fileId)) return notFound();
      try {
        const file = await service.read(learner, fileId);
        return file ? json(file) : notFound();
      } catch {
        return unavailable();
      }
    },
    async update(request: Request, context: Context) {
      const learner = await requireLearner(request);
      if (learner instanceof Response) return learner;
      const { fileId } = await context.params;
      if (!isPlaygroundFileId(fileId)) return notFound();
      const body = await readMutation(request);
      if (body instanceof Response) return body;
      if (!isObject(body) || Object.keys(body).length !== 2)
        return json({ error: "Provide the source and saved revision." }, 400);
      const { source, revision } = body;
      if (
        !isPlaygroundFileSource(source) ||
        typeof revision !== "number" ||
        !Number.isInteger(revision) ||
        revision < 1 ||
        revision >= 2_147_483_647
      )
        return json(
          {
            error:
              "Provide plain-text source up to 32 KiB and a valid revision.",
          },
          400,
        );
      try {
        const result = await service.update(learner, fileId, {
          source,
          revision,
        });
        if (result === "missing") return notFound();
        if (result === "conflict")
          return json(
            { error: "A newer revision was saved. Your draft is still here." },
            409,
          );
        return json(result.file);
      } catch {
        return unavailable();
      }
    },
  };
}
