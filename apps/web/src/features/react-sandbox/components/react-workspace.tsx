"use client";
import type { Compartment, EditorState } from "@codemirror/state";
import {
  SandpackConsole,
  SandpackProvider,
  type SandpackTheme,
  useSandpack,
  useSandpackClient,
} from "@codesandbox/sandpack-react";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { RotateCcwIcon, SendIcon } from "@workspace/ui/components/icons";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs";
import { ThemeSwitcher } from "@workspace/ui/components/theme-switcher";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { staleClosureCounter as exercise } from "@/content/react/practice/stale-closure-counter/exercise";
import { LearningWorkspace } from "@/features/learning/components/learning-workspace";
import { CodeEditor } from "@/features/problems/components/javascript-editor";
import { ProblemTutor } from "@/features/problems/components/problem-tutor";
import { parseTutorRequest } from "@/features/problems/lib/problem-tutor-contract";
import { TutorSession } from "@/features/problems/state/problem-tutor";
import styles from "./react-workspace.module.css";

const theme: SandpackTheme = {
  colors: {
    surface1: "var(--card)",
    surface2: "var(--muted)",
    surface3: "var(--accent)",
    clickable: "var(--muted-foreground)",
    base: "var(--foreground)",
    disabled: "var(--muted-foreground)",
    hover: "var(--foreground)",
    accent: "var(--primary)",
    error: "var(--destructive)",
    errorSurface: "var(--muted)",
  },
  syntax: {
    plain: "var(--foreground)",
    comment: "var(--code-comment)",
    keyword: "var(--code-keyword)",
    definition: "var(--foreground)",
    punctuation: "var(--foreground)",
    property: "var(--foreground)",
    tag: "var(--code-keyword)",
    static: "var(--code-string)",
    string: "var(--code-string)",
  },
  font: {
    body: "system-ui, sans-serif",
    mono: "Menlo, monospace",
    size: "13px",
    lineHeight: "24px",
  },
};

// Stable inputs prevent Sandpack from resetting the draft on a theme change.
const files = {
  "/App.tsx": exercise.starter,
  "/styles.css": { code: exercise.css, hidden: true },
};
const setup = { dependencies: { react: "19.3.1", "react-dom": "19.3.1" } };

export function ReactWorkspace() {
  const [source, setSource] = useState(exercise.starter);
  const [submission, setSubmission] = useState<{
    code: string;
    revision: number;
  } | null>(null);
  const editorState = useRef<EditorState | null>(null);
  const editorTheme = useRef<Compartment | null>(null);
  const editorCallbacks = useRef<{
    setSource: (source: string) => void;
    run: () => void;
  } | null>(null);
  const submit = () => {
    const code = editorState.current?.doc.toString() ?? source;
    setSubmission((previous) => ({
      code,
      revision: (previous?.revision ?? 0) + 1,
    }));
  };
  editorCallbacks.current = { setSource, run: submit };
  return (
    <TutorSession
      key={exercise.id}
      workspace={{
        id: exercise.id,
        source,
        readCurrentSource: () => editorState.current?.doc.toString() ?? source,
        validateRequest: (value) => parseTutorRequest(value),
        feedback: () => ({}),
        endpoint: `/api/react/exercises/${encodeURIComponent(exercise.id)}/tutor`,
      }}
    >
      <LearningWorkspace
        subjectTitle="React"
        backHref="/react/practice"
        lesson={<ExercisePanel />}
        code={
          <section className="learning-panel" aria-label="Code editor">
            <header className="learning-panel-header justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <span className="shrink-0 font-medium">Code</span>
                <span className="truncate text-xs text-muted-foreground">
                  App.tsx · TypeScript
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Reset code"
                  title="Reset code"
                  onClick={() => setSource(exercise.starter)}
                >
                  <RotateCcwIcon aria-hidden="true" />
                </Button>
                <ThemeSwitcher />
              </div>
            </header>
            <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
              <CodeEditor
                typescript
                session={{ source, editorState, editorTheme, editorCallbacks }}
              />
            </div>
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t px-3 py-2">
              <p className="text-xs text-muted-foreground">
                Draft lasts for this visit.
              </p>
              <Button type="button" variant="info" size="sm" onClick={submit}>
                <SendIcon aria-hidden="true" data-icon="inline-start" />
                Submit
              </Button>
            </div>
          </section>
        }
        output={
          <section
            className={`learning-panel ${styles.output}`}
            aria-label="React output"
          >
            {submission ? (
              <SubmittedOutput
                key={submission.revision}
                code={submission.code}
              />
            ) : (
              <OutputTabs
                preview={
                  <OutputPrompt>
                    Submit your code to render the React preview.
                  </OutputPrompt>
                }
                console={
                  <OutputPrompt>
                    Submit your code to see console output.
                  </OutputPrompt>
                }
              />
            )}
            <p
              role="status"
              className="shrink-0 border-t px-3 py-2 text-xs text-muted-foreground"
            >
              {!submission
                ? "Ready to submit."
                : source !== submission.code
                  ? "Code changed since last submission. Select Submit to update the preview."
                  : "Showing submitted code."}
            </p>
          </section>
        }
        tutor={
          <ProblemTutor contextDescription="The tutor receives your current code and the exercise instructions." />
        }
      />
    </TutorSession>
  );
}

function ExercisePanel() {
  return (
    <section className="learning-panel" aria-label="React exercise">
      <header className="learning-panel-header font-medium">Problem</header>
      <div className="flex min-h-0 flex-col gap-5 overflow-y-auto p-5">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{exercise.topic}</Badge>
          <Badge variant="amber">{exercise.difficulty}</Badge>
        </div>
        <h1 className="text-2xl leading-8 font-semibold">{exercise.title}</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          {exercise.statement}
        </p>
        <h2 className="font-semibold">Requirements</h2>
        <ul className="flex list-disc flex-col gap-3 pl-5 text-sm leading-6 text-muted-foreground">
          {exercise.requirements.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="text-xs leading-5 text-muted-foreground">
          Submit sends the exercise files to CodeSandbox for a preview.
          TypeScript is transpiled without semantic type checking.
        </p>
      </div>
    </section>
  );
}

function OutputPrompt({ children }: { children: ReactNode }) {
  return (
    <div className="grid h-full min-h-32 place-items-center p-6 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

function OutputTabs({
  preview,
  console,
}: {
  preview: ReactNode;
  console: ReactNode;
}) {
  return (
    <Tabs defaultValue="preview" className="min-h-0 min-w-0 flex-1 gap-0">
      <div className="learning-panel-header overflow-x-auto">
        <TabsList
          variant="line"
          tone="accent"
          aria-label="Execution output"
          className="shrink-0"
        >
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="console">Console / errors</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent
        value="preview"
        forceMount
        className="min-h-0 overflow-auto data-[state=inactive]:hidden"
      >
        {preview}
      </TabsContent>
      <TabsContent
        value="console"
        forceMount
        className="min-h-0 overflow-auto data-[state=inactive]:hidden"
      >
        {console}
      </TabsContent>
    </Tabs>
  );
}

function SubmittedOutput({ code }: { code: string }) {
  const submittedFiles = useMemo(
    () => ({ ...files, "/App.tsx": code }),
    [code],
  );
  return (
    <SandpackProvider
      template="react-ts"
      theme={theme}
      customSetup={setup}
      files={submittedFiles}
      options={{ initMode: "immediate", autorun: false, bundlerTimeOut: 30000 }}
    >
      <OutputPanels />
    </SandpackProvider>
  );
}

function OutputPanels() {
  const { sandpack, listen } = useSandpack();
  const [ready, setReady] = useState(false);
  useEffect(
    () =>
      listen((message) => {
        if (message.type === "start") setReady(false);
        if (
          message.type === "done" ||
          (message.type === "action" && message.action === "show-error")
        )
          setReady(true);
      }),
    [listen],
  );
  const error = sandpack.error && (
    <p role="alert" className="border-b p-3 text-sm text-destructive">
      {sandpack.error.path ?? "/App.tsx"}: {sandpack.error.message}
    </p>
  );
  return (
    <>
      <OutputTabs
        preview={
          <>
            {error}
            <Preview />
          </>
        }
        console={
          <>
            {error}
            <SandpackConsole
              showSyntaxError
              showRestartButton={false}
              showHeader
              maxMessageCount={100}
              className={styles.console}
            />
          </>
        }
      />
      <p
        role="status"
        className="shrink-0 border-t px-3 py-2 text-xs text-muted-foreground"
      >
        {sandpack.status === "timeout"
          ? "Preview service unavailable. Select Submit to retry."
          : sandpack.error
            ? "Preview error. Correct your code and select Submit again."
            : ready
              ? "Preview ready."
              : "Preparing React preview…"}
      </p>
    </>
  );
}

function Preview() {
  const runtime = useSandpackClient();
  const current = useRef(runtime);
  current.current = runtime;
  useEffect(() => {
    // Start only this submitted snapshot, after development effect replay settles.
    const timer = setTimeout(
      () => void current.current.sandpack.runSandpack(),
      0,
    );
    return () => clearTimeout(timer);
  }, []);
  return (
    <iframe
      ref={runtime.iframe}
      title="React live preview"
      sandbox="allow-scripts allow-same-origin"
      allow="camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'"
      referrerPolicy="no-referrer"
      className={styles.preview}
    />
  );
}
