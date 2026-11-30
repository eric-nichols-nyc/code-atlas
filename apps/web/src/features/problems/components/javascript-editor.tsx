"use client";
import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from "@codemirror/autocomplete";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import {
  bracketMatching,
  indentOnInput,
  syntaxHighlighting,
} from "@codemirror/language";
import { Compartment, EditorState } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { useTheme } from "@workspace/ui/components/theme-provider";
import { useEffect, useRef } from "react";
import { javascriptSyntax, typescriptSyntax } from "@/lib/javascript-syntax";
import {
  type ProblemEditorState,
  useProblemEditor,
} from "../state/problem-context";

function appearance(dark: boolean) {
  return EditorView.theme(
    {
      "&": {
        height: "100%",
        backgroundColor: "var(--card)",
        color: "var(--foreground)",
      },
      ".cm-scroller": {
        overflow: "auto",
        fontFamily: "Menlo, monospace",
        fontSize: "13px",
        lineHeight: "24px",
      },
      ".cm-content": { padding: "16px 0", caretColor: "var(--foreground)" },
      ".cm-gutters": {
        backgroundColor: "var(--card)",
        color: "var(--muted-foreground)",
        border: "none",
      },
      ".cm-activeLine, .cm-activeLineGutter": {
        backgroundColor: "var(--badge-blue)",
      },
      ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": {
        backgroundColor: "var(--accent)",
      },
      ".cm-tooltip": {
        backgroundColor: "var(--popover)",
        borderColor: "var(--border)",
        color: "var(--popover-foreground)",
      },
    },
    { dark },
  );
}
export type CodeEditorSession = Pick<
  ProblemEditorState,
  "source" | "editorState" | "editorTheme" | "editorCallbacks"
>;

export function CodeEditor({
  session: s,
  typescript = false,
  label = typescript ? "React TypeScript source" : "JavaScript solution",
  tabIndentationHintId,
}: {
  session: CodeEditorSession;
  typescript?: boolean;
  label?: string;
  tabIndentationHintId?: string;
}) {
  const { resolvedTheme } = useTheme();
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const current = useRef(s);
  current.current = s;
  useEffect(() => {
    if (!host.current) return;
    const theme = current.current.editorTheme;
    theme.current ??= new Compartment();
    const saved = current.current.editorState.current;
    const state =
      saved ??
      EditorState.create({
        doc: current.current.source,
        extensions: [
          lineNumbers(),
          history(),
          drawSelection(),
          highlightActiveLine(),
          highlightActiveLineGutter(),
          javascript({ typescript, jsx: typescript }),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          autocompletion(),
          syntaxHighlighting(typescript ? typescriptSyntax : javascriptSyntax),
          keymap.of([
            {
              key: "Mod-Enter",
              run: () => {
                current.current.editorCallbacks.current?.run();
                return true;
              },
            },
            ...(tabIndentationHintId ? [indentWithTab] : []),
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            ...completionKeymap,
          ]),
          theme.current.of(
            appearance(document.documentElement.matches(".dark, .brown")),
          ),
          EditorView.contentAttributes.of({
            "aria-label": label,
            ...(tabIndentationHintId
              ? { "aria-describedby": tabIndentationHintId }
              : {}),
            spellcheck: "false",
          }),
          EditorView.updateListener.of((update) => {
            current.current.editorState.current = update.state;
            if (update.docChanged)
              current.current.editorCallbacks.current?.setSource(
                update.state.doc.toString(),
              );
          }),
        ],
      });
    const instance = new EditorView({ parent: host.current, state });
    view.current = instance;
    // A restored state carries the old compartment object; retain it alongside the state.
    return () => {
      current.current.editorState.current = instance.state;
      instance.destroy();
      view.current = null;
    };
  }, [typescript, label, tabIndentationHintId]);
  useEffect(() => {
    const instance = view.current;
    const theme = current.current.editorTheme;
    if (instance && theme.current)
      instance.dispatch({
        effects: theme.current.reconfigure(
          appearance(
            resolvedTheme === "dark" || resolvedTheme === "dark-purple",
          ),
        ),
      });
  }, [resolvedTheme]);
  useEffect(() => {
    const instance = view.current;
    if (instance && instance.state.doc.toString() !== s.source)
      instance.dispatch({
        changes: { from: 0, to: instance.state.doc.length, insert: s.source },
      });
  }, [s.source]);
  return (
    <div
      ref={host}
      className="h-full min-h-0 min-w-0"
      data-testid={typescript ? "typescript-editor" : "javascript-editor"}
    />
  );
}

export default function JavaScriptEditor({
  tabIndentationHintId,
}: {
  tabIndentationHintId?: string;
}) {
  return (
    <CodeEditor
      session={useProblemEditor()}
      tabIndentationHintId={tabIndentationHintId}
    />
  );
}
