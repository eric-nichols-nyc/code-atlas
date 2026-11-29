import "server-only";
import { getDb } from "@workspace/db";
import {
  type CreatePlaygroundFile,
  PLAYGROUND_FILE_PAGE_SIZE,
  type PlaygroundFile,
  type PlaygroundFilePage,
  type PlaygroundRuntime,
  type UpdatePlaygroundFile,
} from "../../playground-files/contract";

const summaryFields = { id: true, title: true, updatedAt: true } as const;
const fileFields = {
  ...summaryFields,
  runtime: true,
  source: true,
  revision: true,
} as const;

function toWire<T extends { updatedAt: Date }>(row: T) {
  return { ...row, updatedAt: row.updatedAt.toISOString() };
}

type UpdateResult = { file: PlaygroundFile } | "missing" | "conflict";

export function createPlaygroundFilesService(database = getDb) {
  function forLearner(neonUserId: string) {
    if (!neonUserId) throw new Error("Verified identity required.");
    const db = database();
    const findOwner = () =>
      db.user.findUnique({ where: { neonUserId }, select: { id: true } });
    return { db, findOwner };
  }

  return {
    async list(
      neonUserId: string,
      runtime: PlaygroundRuntime,
      cursor?: string,
    ): Promise<PlaygroundFilePage> {
      const { db, findOwner } = forLearner(neonUserId);
      const owner = await findOwner();
      if (!owner) return { files: [], nextCursor: null };
      const rows = await db.playgroundFile.findMany({
        where: { userId: owner.id, runtime },
        select: summaryFields,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: PLAYGROUND_FILE_PAGE_SIZE + 1,
        ...(cursor
          ? { cursor: { userId_id: { userId: owner.id, id: cursor } }, skip: 1 }
          : {}),
      });
      const page = rows.slice(0, PLAYGROUND_FILE_PAGE_SIZE);
      return {
        files: page.map(toWire),
        nextCursor:
          rows.length > page.length ? (page.at(-1)?.id ?? null) : null,
      };
    },
    async read(neonUserId: string, id: string): Promise<PlaygroundFile | null> {
      const { db, findOwner } = forLearner(neonUserId);
      const owner = await findOwner();
      if (!owner) return null;
      const row = await db.playgroundFile.findUnique({
        where: { userId_id: { userId: owner.id, id } },
        select: fileFields,
      });
      return row && toWire(row);
    },
    async create(
      neonUserId: string,
      file: CreatePlaygroundFile,
    ): Promise<PlaygroundFile> {
      const { db } = forLearner(neonUserId);
      await db.user.createMany({ data: { neonUserId }, skipDuplicates: true });
      const owner = await db.user.findUniqueOrThrow({
        where: { neonUserId },
        select: { id: true },
      });
      await db.playgroundFile.createMany({
        data: { ...file, userId: owner.id },
        skipDuplicates: true,
      });
      return toWire(
        await db.playgroundFile.findUniqueOrThrow({
          where: { userId_id: { userId: owner.id, id: file.id } },
          select: fileFields,
        }),
      );
    },
    async update(
      neonUserId: string,
      id: string,
      { revision, source }: UpdatePlaygroundFile,
    ): Promise<UpdateResult> {
      const { db, findOwner } = forLearner(neonUserId);
      const owner = await findOwner();
      if (!owner) return "missing";
      const key = { userId: owner.id, id };
      const [updated] = await db.playgroundFile.updateManyAndReturn({
        where: { ...key, revision },
        data: { source, revision: { increment: 1 } },
        select: fileFields,
      });
      if (updated) return { file: toWire(updated) };

      const current = await db.playgroundFile.findUnique({
        where: { userId_id: key },
        select: fileFields,
      });
      if (!current) return "missing";
      return current.revision === revision + 1 && current.source === source
        ? { file: toWire(current) }
        : "conflict";
    },
  };
}

export type PlaygroundFilesService = ReturnType<
  typeof createPlaygroundFilesService
>;
