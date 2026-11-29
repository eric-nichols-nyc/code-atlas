"use client";

import { useSandpack } from "@codesandbox/sandpack-react";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import {
  ReactPreviewFrame,
  ReactPreviewProvider,
} from "@/features/react-sandbox/components/react-preview";
import { ReactPlaygroundSplit } from "./react-playground-split";

export type PreviewStatus = "preparing" | "ready" | "error" | "unavailable";
export type PreviewRun = { id: number; source: string; status: PreviewStatus };

const previewCss = `
  :root { color-scheme: light dark; }
  body { margin: 0; font: 14px system-ui, sans-serif; }
  #root { display: grid; min-height: 100vh; place-items: center; }
  button { font: inherit; padding: 6px 12px; }
`;
const statusText = {
  preparing: "Preparing preview…",
  ready: "Preview ready.",
  error: "Preview error.",
  unavailable: "Preview unavailable.",
};
const maxLogEntries = 100;
const maxLogCharacters = 2_000;

type ReportStatus = (id: number, status: PreviewStatus) => void;
type ConsoleState = { id: number; logs: string[]; error: string };
type ConsoleUpdate = { logs: string[]; clear: boolean } | { error: string };
type ReportConsole = (id: number, update: ConsoleUpdate) => void;

export function ReactPlaygroundOutput({
  run,
  flow,
  reportStatus,
}: {
  run: PreviewRun | null;
  flow: boolean;
  reportStatus: ReportStatus;
}) {
  const [diagnostics, setDiagnostics] = useState<ConsoleState | null>(null);
  const reportConsole = useCallback<ReportConsole>((id, update) => {
    setDiagnostics((previous) => {
      if (previous && previous.id > id) return previous;
      const current =
        previous?.id === id ? previous : { id, logs: [], error: "" };
      if ("error" in update) return { ...current, error: update.error };
      return {
        ...current,
        logs: [...(update.clear ? [] : current.logs), ...update.logs].slice(
          -maxLogEntries,
        ),
      };
    });
  }, []);
  const activeRun = run && run.status !== "unavailable" ? run : null;
  const consoleOutput = diagnostics?.id === activeRun?.id ? diagnostics : null;
  const status = run
    ? statusText[consoleOutput?.error ? "error" : run.status]
    : "Awaiting Run";

  return (
    <div className="min-h-0 flex-1">
      <ReactPlaygroundSplit
        kind="output"
        flow={flow}
        first={
          <section
            className="learning-panel"
            aria-labelledby="react-playground-preview-title"
          >
            <div className="learning-panel-header min-h-12 flex-wrap justify-between gap-1 bg-muted/55 py-1.5">
              <h2 id="react-playground-preview-title" className="font-medium">
                Preview
              </h2>
              <p role="status" className="text-muted-foreground text-xs">
                {status}
              </p>
            </div>
            <div className="flex min-h-64 flex-1 flex-col md:min-h-0">
              {activeRun ? (
                <ReactPreviewProvider
                  key={activeRun.id}
                  code={activeRun.source}
                  css={previewCss}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    flex: 1,
                    minHeight: 0,
                  }}
                >
                  <RunningPreview
                    runId={activeRun.id}
                    reportStatus={reportStatus}
                    reportConsole={reportConsole}
                  />
                </ReactPreviewProvider>
              ) : (
                <Prompt>
                  {run
                    ? "The preview did not start. Select Run to retry."
                    : "Run your code to see the preview."}
                </Prompt>
              )}
            </div>
          </section>
        }
        second={
          <section
            className="learning-panel"
            aria-labelledby="react-playground-console-title"
          >
            <h2
              id="react-playground-console-title"
              className="learning-panel-header min-h-12 bg-muted/55 py-1.5 font-medium"
            >
              Console
            </h2>
            <div className="min-h-20 max-h-64 flex-1 overflow-auto md:min-h-0 md:max-h-none">
              {consoleOutput?.error && (
                <p
                  role="alert"
                  className="whitespace-pre-wrap break-words border-b p-3 text-destructive text-sm"
                >
                  {consoleOutput.error}
                </p>
              )}
              {consoleOutput?.logs.length ? (
                <pre className="whitespace-pre-wrap break-words p-3 font-mono text-sm">
                  {consoleOutput.logs.join("\n")}
                </pre>
              ) : (
                !consoleOutput?.error && (
                  <Prompt>
                    {run
                      ? "No console messages."
                      : "Run your code to see console output."}
                  </Prompt>
                )
              )}
            </div>
          </section>
        }
      />
    </div>
  );
}

function Prompt({ children }: { children: ReactNode }) {
  return (
    <p className="grid h-full min-h-20 flex-1 place-items-center p-4 text-center text-muted-foreground text-sm">
      {children}
    </p>
  );
}

function RunningPreview({
  runId,
  reportStatus,
  reportConsole,
}: {
  runId: number;
  reportStatus: ReportStatus;
  reportConsole: ReportConsole;
}) {
  const { sandpack, listen } = useSandpack();
  useEffect(
    () =>
      listen((message) => {
        if (message.type === "action" && message.action === "show-error")
          reportStatus(runId, "error");
        if (message.type === "done")
          reportStatus(runId, message.compilatonError ? "error" : "ready");
        if (message.type !== "console" || !Array.isArray(message.log)) return;
        let logs: string[] = [];
        let clear = message.log.length > maxLogEntries;
        for (const entry of message.log.slice(-maxLogEntries)) {
          if (entry.method === "clear") {
            logs = [];
            clear = true;
          } else if (Array.isArray(entry.data)) {
            const text = entry.data
              .slice(0, 12)
              .map((arg) => String(arg).slice(0, maxLogCharacters))
              .join(" ")
              .slice(0, maxLogCharacters);
            logs.push(`[${entry.method}] ${text}`);
          }
        }
        reportConsole(runId, { logs, clear });
      }),
    [runId, listen, reportStatus, reportConsole],
  );
  useEffect(() => {
    if (sandpack.status === "timeout") reportStatus(runId, "unavailable");
  }, [runId, reportStatus, sandpack.status]);
  const error = sandpack.error
    ? `${(sandpack.error.path ?? "App.tsx").slice(0, 160)}: ${sandpack.error.message.slice(0, maxLogCharacters)}`
    : "";
  useEffect(() => {
    reportConsole(runId, { error });
  }, [runId, error, reportConsole]);

  return <ReactPreviewFrame className="block h-full w-full flex-1 border-0" />;
}
