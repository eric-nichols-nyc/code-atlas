"use client";

import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@workspace/ui/components/sheet";
import {
  type MouseEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  PLAYGROUND_TITLE_LIMIT,
  type PlaygroundFile,
  type PlaygroundFilePage,
  type PlaygroundFileSummary,
  type PlaygroundRuntime,
} from "../contract";

const collection = "/api/playground/files";
type DialogMode = "name" | "files";

export function PlaygroundHeader({
  runtime,
  starter,
  source,
  readSource,
  openSource,
  children,
}: {
  runtime: PlaygroundRuntime;
  starter: string;
  source: string;
  readSource: () => string;
  openSource: (source: string) => void;
  children?: ReactNode;
}) {
  const [file, setFile] = useState<PlaygroundFile | null>(null);
  const [mode, setMode] = useState<DialogMode | null>(null);
  const [namedCopy, setNamedCopy] = useState(false);
  const [name, setName] = useState("");
  const [files, setFiles] = useState<PlaygroundFilePage | null>(null);
  const [confirmFile, setConfirmFile] = useState<PlaygroundFileSummary | null>(
    null,
  );
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const [busy, setBusy] = useState(false);
  const activeRequest = useRef<AbortController | null>(null);
  const creationId = useRef<string | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const nameInput = useRef<HTMLInputElement | null>(null);

  useEffect(() => () => activeRequest.current?.abort(), []);
  useEffect(() => {
    if (mode === "name") nameInput.current?.focus();
  }, [mode]);

  const baseline = file?.source ?? starter;
  const dirty = source !== baseline;

  async function request<T>(
    url: string,
    init?: RequestInit,
  ): Promise<T | null> {
    if (activeRequest.current) return null;
    const controller = new AbortController();
    activeRequest.current = controller;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(url, {
        ...init,
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(15_000),
        ]),
      });
      const data = await response.json();
      if (controller.signal.aborted) return null;
      if (!response.ok) {
        setError(
          typeof data?.error === "string"
            ? data.error
            : "The request failed. Please retry.",
        );
        if (response.status === 409) setConflict(true);
        return null;
      }
      return data as T;
    } catch {
      if (!controller.signal.aborted)
        setError("Saved files are unavailable. Your draft is still here.");
      return null;
    } finally {
      if (activeRequest.current === controller) activeRequest.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  async function loadFiles(cursor?: string) {
    const params = new URLSearchParams({ runtime });
    if (cursor) params.set("cursor", cursor);
    const page = await request<PlaygroundFilePage>(`${collection}?${params}`);
    if (page)
      setFiles((previous) =>
        cursor && previous
          ? { ...page, files: [...previous.files, ...page.files] }
          : page,
      );
  }

  function close() {
    if (activeRequest.current) return;
    setMode(null);
    setConfirmFile(null);
  }

  function askName(copy: boolean) {
    setError("");
    setNamedCopy(copy);
    setName(
      copy && file
        ? `${file.title.slice(0, PLAYGROUND_TITLE_LIMIT - 5)} copy`
        : "",
    );
    setMode("name");
  }

  async function save(create: boolean) {
    const snapshot = readSource();
    if (create) creationId.current ??= crypto.randomUUID();
    const id = create ? creationId.current : file?.id;
    if (!id) return;
    const saved = await request<PlaygroundFile>(
      create ? collection : `${collection}/${id}`,
      {
        method: create ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          create
            ? { id, title: name, runtime, source: snapshot }
            : { revision: file?.revision, source: snapshot },
        ),
      },
    );
    if (!saved) return;
    setFile(saved);
    setConflict(false);
    creationId.current = null;
    close();
  }

  async function open(selected: PlaygroundFileSummary) {
    const saved = await request<PlaygroundFile>(`${collection}/${selected.id}`);
    if (!saved) return;
    if (saved.runtime !== runtime) {
      setError("Open this file from its matching Playground.");
      return;
    }
    creationId.current = null;
    setFile(saved);
    openSource(saved.source);
    setConflict(false);
    close();
  }

  function selectFile(selected: PlaygroundFileSummary) {
    setError("");
    if (readSource() !== baseline) setConfirmFile(selected);
    else void open(selected);
  }

  function showFiles(event: MouseEvent<HTMLButtonElement>) {
    trigger.current = event.currentTarget;
    setFiles(null);
    setConfirmFile(null);
    setMode("files");
    void loadFiles();
  }

  return (
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-semibold text-3xl tracking-tight md:text-[40px]">
          Playground
        </h1>
        <p
          role="status"
          className="mt-1.5 break-words text-muted-foreground text-sm"
        >
          {file
            ? `${file.title} · ${dirty ? "Unsaved changes" : "Saved to your account"}`
            : dirty
              ? "Unsaved draft"
              : "Your draft lasts until you leave or reload."}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="pointer-coarse:min-h-11"
          disabled={busy}
          aria-haspopup="dialog"
          onClick={showFiles}
        >
          Saved files
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="pointer-coarse:min-h-11"
          disabled={busy}
          aria-haspopup={file ? undefined : "dialog"}
          onClick={(event) => {
            trigger.current = event.currentTarget;
            if (file) void save(false);
            else askName(false);
          }}
        >
          {busy && !mode ? "Saving…" : "Save"}
        </Button>
        {children}
      </div>
      {!mode && error && (
        <div className="flex w-full flex-wrap items-center gap-2">
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
          {conflict && file && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={(event) => {
                  trigger.current = event.currentTarget;
                  setMode("files");
                  selectFile(file);
                }}
              >
                Open latest
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={(event) => {
                  trigger.current = event.currentTarget;
                  askName(true);
                }}
              >
                Save a copy
              </Button>
            </>
          )}
        </div>
      )}
      <Sheet
        open={mode !== null}
        onOpenChange={(open) => {
          if (!open) close();
        }}
      >
        <SheetContent
          side="top"
          className="inset-auto top-1/2 left-1/2 max-h-[85svh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border p-5 data-[state=closed]:animate-none data-[state=open]:animate-none"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.current?.focus();
          }}
          showCloseButton={false}
        >
          {mode === "name" ? (
            <>
              <div className="space-y-1">
                <SheetTitle>
                  {namedCopy ? "Save a copy" : "Save file"}
                </SheetTitle>
                <SheetDescription>
                  Keep this draft in your Code Atlas account.
                </SheetDescription>
              </div>
              <form
                className="grid gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (name.trim()) void save(true);
                }}
              >
                <div className="grid gap-2">
                  <Label htmlFor="playground-file-name">Name</Label>
                  <Input
                    id="playground-file-name"
                    ref={nameInput}
                    required
                    maxLength={PLAYGROUND_TITLE_LIMIT}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </div>
                {error && (
                  <p role="alert" className="text-destructive text-sm">
                    {error}
                  </p>
                )}
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={close}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={busy || !name.trim()}>
                    {busy ? "Saving…" : "Save"}
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <>
              <div className="space-y-1">
                <SheetTitle>
                  {confirmFile ? "Open saved file?" : "Saved files"}
                </SheetTitle>
                <SheetDescription>
                  {confirmFile
                    ? `Opening “${confirmFile.title}” will replace your unsaved changes.`
                    : "Choose a file to open in this Playground."}
                </SheetDescription>
              </div>
              {error && (
                <p role="alert" className="text-destructive text-sm">
                  {error}
                </p>
              )}
              {confirmFile ? (
                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={() => {
                      setConfirmFile(null);
                      setError("");
                      if (!files) void loadFiles();
                    }}
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    disabled={busy}
                    onClick={() => void open(confirmFile)}
                  >
                    {busy ? "Opening…" : "Open file"}
                  </Button>
                </div>
              ) : (
                <>
                  {busy && (
                    <p role="status" className="text-muted-foreground text-sm">
                      Loading saved files…
                    </p>
                  )}
                  {files?.files.length ? (
                    <ul className="grid gap-1" aria-label="Available files">
                      {files.files.map((saved) => (
                        <li key={saved.id} className="min-w-0">
                          <Button
                            type="button"
                            variant="outline"
                            disabled={busy}
                            className="h-auto min-h-10 w-full justify-start whitespace-normal break-all text-left"
                            onClick={() => selectFile(saved)}
                          >
                            {saved.title}
                          </Button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    files && (
                      <p className="text-muted-foreground text-sm">
                        You haven’t saved any files here yet.
                      </p>
                    )
                  )}
                  <div className="flex flex-wrap justify-end gap-2">
                    {files?.nextCursor && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={busy}
                        onClick={() =>
                          void loadFiles(files.nextCursor ?? undefined)
                        }
                      >
                        Load more
                      </Button>
                    )}
                    {!files && error && (
                      <Button
                        type="button"
                        disabled={busy}
                        onClick={() => void loadFiles()}
                      >
                        Retry
                      </Button>
                    )}
                    {file && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={busy}
                        onClick={() => askName(true)}
                      >
                        Save a copy
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      disabled={busy}
                      onClick={close}
                    >
                      Close
                    </Button>
                  </div>
                </>
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </header>
  );
}
