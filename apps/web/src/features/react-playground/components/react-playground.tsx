"use client";

import { MAX_SOURCE_BYTES } from "@workspace/problems";
import { Button } from "@workspace/ui/components/button";
import {
  Clock3Icon,
  FileCode2Icon,
  PlayIcon,
} from "@workspace/ui/components/icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { PlaygroundHeader } from "@/features/playground-files/components/playground-header";
import { usePlaygroundEditor } from "@/features/playground-files/use-playground-editor";
import { CodeEditor } from "@/features/problems/components/javascript-editor";
import { REACT_PREVIEW_DEADLINE_MS } from "@/features/react-sandbox/components/react-preview";
import {
  type PreviewRun,
  type PreviewStatus,
  ReactPlaygroundOutput,
} from "./react-playground-output";
import {
  ReactPlaygroundSplit,
  usePlaygroundFlow,
} from "./react-playground-split";

const starter = `import { useState } from "react";
import "./styles.css";

export default function App() {
  const [count, setCount] = useState(0);

  function increment() {
    const next = count + 1;
    setCount(next);
    console.log("Count:", next);
  }

  return (
    <button onClick={increment}>
      Count: {count}
    </button>
  );
}
`;

export function ReactPlayground() {
  const {
    source,
    setSource,
    session,
    editorKey,
    editorCallbacks,
    readSource: readCurrentSource,
    replaceSource,
  } = usePlaygroundEditor(starter);
  const [run, setRun] = useState<PreviewRun | null>(null);
  const [inputError, setInputError] = useState("");
  const flow = usePlaygroundFlow();
  const nextRunId = useRef(0);
  const pending = useRef<number | null>(null);

  const reportStatus = useCallback((id: number, status: PreviewStatus) => {
    if (pending.current === id) pending.current = null;
    setRun((current) =>
      current?.id === id && current.status !== "unavailable"
        ? { ...current, status }
        : current,
    );
  }, []);

  useEffect(() => {
    if (run?.status !== "preparing") return;
    const deadline = setTimeout(
      () => reportStatus(run.id, "unavailable"),
      REACT_PREVIEW_DEADLINE_MS,
    );
    return () => clearTimeout(deadline);
  }, [run, reportStatus]);

  function openSource(next: string) {
    pending.current = null;
    setRun(null);
    setInputError("");
    replaceSource(next);
  }

  function startRun() {
    if (pending.current !== null) return;
    const snapshot = readCurrentSource();
    if (!snapshot.trim()) {
      setInputError("Enter React code to run.");
      return;
    }
    if (new TextEncoder().encode(snapshot).byteLength > MAX_SOURCE_BYTES) {
      setInputError("React source must be 32 KiB or less.");
      return;
    }
    const id = ++nextRunId.current;
    pending.current = id;
    setInputError("");
    setRun({ id, source: snapshot, status: "preparing" });
  }

  editorCallbacks.current = {
    setSource: (value) => {
      setInputError("");
      setSource(value);
    },
    run: startRun,
  };

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 md:px-6 md:py-9">
      <PlaygroundHeader
        runtime="react"
        starter={starter}
        source={source}
        readSource={readCurrentSource}
        openSource={openSource}
      />
      <div
        className="mt-5 min-w-0 md:mt-6 md:flex md:min-h-[30rem] md:grow md:basis-0"
        data-layout={flow ? "flow" : "split"}
      >
        <ReactPlaygroundSplit
          kind="workspace"
          flow={flow}
          first={
            <section
              className="learning-panel"
              aria-labelledby="react-playground-source"
            >
              <div className="learning-panel-header min-h-12 justify-between bg-muted/55 py-1.5">
                <h2
                  id="react-playground-source"
                  className="flex items-center gap-2 font-medium"
                >
                  <FileCode2Icon
                    aria-hidden="true"
                    className="size-4 text-muted-foreground"
                  />
                  App.tsx
                </h2>
                <Button
                  type="button"
                  size="sm"
                  className="pointer-coarse:min-h-11 aria-disabled:opacity-60"
                  aria-disabled={run?.status === "preparing"}
                  aria-label="Run"
                  aria-keyshortcuts="Meta+Enter Control+Enter"
                  onClick={startRun}
                >
                  <PlayIcon
                    aria-hidden="true"
                    className="size-3.5 fill-current"
                  />
                  Run
                  <kbd className="hidden border-s border-current/25 ps-1.5 text-xs sm:inline">
                    Ctrl/⌘ ↵
                  </kbd>
                </Button>
              </div>
              {inputError && (
                <p
                  role="alert"
                  className="border-b px-3 py-2 text-destructive text-sm"
                >
                  {inputError}
                </p>
              )}
              <div className="h-[clamp(20rem,48svh,32rem)] min-h-0 min-w-0 overflow-hidden md:h-auto md:flex-1">
                <CodeEditor key={editorKey} typescript session={session} />
              </div>
            </section>
          }
          second={
            <section
              className="flex h-full min-h-0 min-w-0 flex-col"
              aria-label="React execution output"
            >
              {run && run.source !== source && (
                <p className="mb-2 flex shrink-0 items-center gap-2 rounded-md bg-badge-amber px-3 py-2 text-badge-amber-foreground text-xs">
                  <Clock3Icon
                    aria-hidden="true"
                    className="size-3.5 shrink-0"
                  />
                  Output is from your last run.
                </p>
              )}
              <ReactPlaygroundOutput
                run={run}
                flow={flow}
                reportStatus={reportStatus}
              />
              <p className="shrink-0 px-3 pt-2 text-muted-foreground text-xs">
                Run sends your code to CodeSandbox for preview. TypeScript is
                transpiled without type checking.
              </p>
            </section>
          }
        />
      </div>
    </main>
  );
}
