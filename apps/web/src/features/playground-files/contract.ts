import { MAX_SOURCE_BYTES } from "@workspace/problems";

export const PLAYGROUND_TITLE_LIMIT = 80;
export const PLAYGROUND_FILE_BODY_LIMIT = 6 * MAX_SOURCE_BYTES + 1024;
export const PLAYGROUND_FILE_PAGE_SIZE = 40;
export type PlaygroundRuntime = "javascript" | "react";

export type PlaygroundFileSummary = {
  id: string;
  title: string;
  updatedAt: string;
};

export type PlaygroundFile = PlaygroundFileSummary & {
  runtime: PlaygroundRuntime;
  source: string;
  revision: number;
};

export type PlaygroundFilePage = {
  files: PlaygroundFileSummary[];
  nextCursor: string | null;
};

export type CreatePlaygroundFile = Pick<
  PlaygroundFile,
  "id" | "runtime" | "source" | "title"
>;
export type UpdatePlaygroundFile = Pick<PlaygroundFile, "source" | "revision">;

export function isPlaygroundRuntime(
  value: unknown,
): value is PlaygroundRuntime {
  return value === "javascript" || value === "react";
}

export function isPlaygroundFileId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
      value,
    )
  );
}

export function isPlaygroundFileSource(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= MAX_SOURCE_BYTES &&
    !value.includes("\0") &&
    new TextEncoder().encode(value).byteLength <= MAX_SOURCE_BYTES
  );
}
