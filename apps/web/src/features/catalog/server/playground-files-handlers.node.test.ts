import { beforeEach, expect, it, vi } from "vitest";
import {
  PLAYGROUND_FILE_BODY_LIMIT,
  type PlaygroundFile,
} from "../../playground-files/contract";
import { createPlaygroundFilesHandlers } from "./playground-files-handlers";

const session = vi.hoisted(() => ({ user: "learner-A" as string | null }));
vi.mock("@/lib/auth", () => ({ isAuthConfigured: () => true }));
vi.mock("@/lib/auth/server", () => ({
  getVerifiedUserId: async () => session.user,
}));

const id = "7dd75a09-dadc-47e0-bfd5-0171a936d580";
const file: PlaygroundFile = {
  id,
  runtime: "javascript",
  title: "Example",
  source: "  // text with spaces\n\n",
  revision: 1,
  updatedAt: "2026-11-28T12:00:00.000Z",
};
const service = {
  list: vi.fn(async () => ({ files: [], nextCursor: null })),
  create: vi.fn(async () => file),
  read: vi.fn(async (owner: string) => (owner === "learner-A" ? file : null)),
  update: vi.fn(
    async (
      owner: string,
    ): Promise<{ file: PlaygroundFile } | "missing" | "conflict"> =>
      owner === "learner-A" ? "conflict" : "missing",
  ),
};
const handlers = createPlaygroundFilesHandlers(service);
const context = { params: Promise.resolve({ fileId: id }) };
const ownerOrigin = "http://localhost:3000";

function request(
  method: string,
  body?: unknown,
  origin: string | null = ownerOrigin,
) {
  return new Request(
    `${ownerOrigin}/api/playground/files?runtime=javascript&owner=forged`,
    {
      method,
      headers: origin ? { origin } : {},
      ...(body === undefined
        ? {}
        : { body: typeof body === "string" ? body : JSON.stringify(body) }),
    },
  );
}

beforeEach(() => {
  session.user = "learner-A";
  vi.clearAllMocks();
});

it("checks session and mutation origin before calling the account service", async () => {
  session.user = null;
  expect((await handlers.list(request("GET"))).status).toBe(401);
  expect((await handlers.read(request("GET"), context)).status).toBe(401);
  session.user = "learner-A";
  expect(
    (await handlers.create(request("POST", {}, "https://example.test"))).status,
  ).toBe(403);
  expect(
    (await handlers.update(request("PUT", {}, null), context)).status,
  ).toBe(403);
  for (const method of Object.values(service))
    expect(method).not.toHaveBeenCalled();
});

it("uses the verified owner and preserves source whitespace without sending cached data", async () => {
  const { id, runtime, title, source } = file;
  const response = await handlers.create(
    request("POST", { id, runtime, title: `  ${title}  `, source }),
  );
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toEqual(file);
  expect(service.create).toHaveBeenCalledWith("learner-A", {
    id,
    runtime,
    title,
    source,
  });
  expect((await handlers.list(request("GET"))).status).toBe(200);
  expect(service.list).toHaveBeenCalledWith("learner-A", runtime, undefined);
});

it("rejects extra owner fields, oversized source, and invalid revisions", async () => {
  const { id, runtime, title, source } = file;
  for (const body of [
    { id, runtime, title, source, owner: "other" },
    { id, runtime, title, source: "é".repeat(16_385) },
  ])
    expect((await handlers.create(request("POST", body))).status).toBe(400);
  expect(
    (
      await handlers.create(
        request("POST", "x".repeat(PLAYGROUND_FILE_BODY_LIMIT + 1)),
      )
    ).status,
  ).toBe(413);
  expect(
    (await handlers.update(request("PUT", { revision: 0, source }), context))
      .status,
  ).toBe(400);
  expect(service.create).not.toHaveBeenCalled();
  expect(service.update).not.toHaveBeenCalled();
});

it("reports conflicts only for the owner and gives inaccessible files the missing response", async () => {
  const body = { revision: 1, source: "other source" };
  expect((await handlers.update(request("PUT", body), context)).status).toBe(
    409,
  );
  session.user = "learner-B";
  const read = await handlers.read(request("GET"), context);
  const update = await handlers.update(request("PUT", body), context);
  expect(read.status).toBe(404);
  expect(update.status).toBe(404);
  expect(await read.json()).toEqual(await update.json());
});
