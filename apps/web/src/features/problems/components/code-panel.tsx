"use client";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import {
  PlayIcon,
  RotateCcwIcon,
  SendIcon,
  Share2Icon,
  SparklesIcon,
} from "@workspace/ui/components/icons";
import { ThemeSwitcher } from "@workspace/ui/components/theme-switcher";
import dynamic from "next/dynamic";
import { useId } from "react";
import {
  useProblemControls,
  useProblemDefinition,
} from "../state/problem-context";

const JavaScriptEditor = dynamic(() => import("./javascript-editor"), {
  ssr: false,
  loading: () => (
    <p className="p-4 text-sm text-muted-foreground" role="status">
      Loading JavaScript editor…
    </p>
  ),
});
export function CodePanel() {
  const s = useProblemControls();
  const tabIndentationHintId = useId();
  const indentOnTab = useProblemDefinition().subjectId === "algorithms";
  return (
    <section className="learning-panel" aria-label="Code editor">
      <div className="learning-panel-header justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 font-medium">Code</span>
          <span className="truncate text-xs text-muted-foreground">
            JavaScript
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Share code (coming soon)"
            title="Share code (coming soon)"
            disabled
          >
            <Share2Icon aria-hidden="true" data-icon="inline-start" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Reset code"
            title="Reset code"
            onClick={s.resetCode}
            disabled={Boolean(s.pending) || !s.canReset}
          >
            <RotateCcwIcon aria-hidden="true" data-icon="inline-start" />
          </Button>
          <ThemeSwitcher />
        </div>
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
        <JavaScriptEditor
          tabIndentationHintId={indentOnTab ? tabIndentationHintId : undefined}
        />
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {s.codeStatus}
          </p>
          {indentOnTab && (
            <p
              id={tabIndentationHintId}
              className="text-xs text-muted-foreground"
            >
              <kbd>Esc</kbd> then <kbd>Tab</kbd> to leave editor
            </p>
          )}
          {s.restoreUnavailable && (
            <Button size="sm" variant="ghost" onClick={s.retryRestore}>
              Retry saved code
            </Button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {s.evaluation.sampleMode && (
            <Badge variant="amber">Sample mode</Badge>
          )}
          <Button
            type="button"
            variant="warning"
            size="sm"
            onClick={() => void s.evaluation.evaluate()}
            disabled={Boolean(s.pending) || s.evaluation.busy}
            aria-label={s.evaluation.busy ? "Evaluating code" : "Evaluate"}
          >
            <SparklesIcon aria-hidden="true" data-icon="inline-start" />
            {s.evaluation.busy ? "Evaluating…" : "Evaluate"}
          </Button>
          <Button
            variant="success"
            size="sm"
            onClick={() => void s.execute("run")}
            disabled={Boolean(s.pending) || s.evaluation.busy}
          >
            <PlayIcon aria-hidden="true" data-icon="inline-start" />
            {s.pending === "run" ? "Running…" : "Run"}
          </Button>
          <Button
            variant="info"
            size="sm"
            onClick={() => void s.execute("submit")}
            disabled={Boolean(s.pending) || s.evaluation.busy}
          >
            <SendIcon aria-hidden="true" data-icon="inline-start" />
            {s.pending === "submit" ? "Submitting…" : "Submit"}
          </Button>
        </div>
      </div>
    </section>
  );
}
