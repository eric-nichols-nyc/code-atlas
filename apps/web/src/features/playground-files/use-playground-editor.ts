"use client";

import type { Compartment, EditorState } from "@codemirror/state";
import { useRef, useState } from "react";
import type { CodeEditorSession } from "@/features/problems/components/javascript-editor";

function freshEditor(key: number) {
  return {
    key,
    editorState: { current: null as EditorState | null },
    editorTheme: { current: null as Compartment | null },
  };
}

export function usePlaygroundEditor(starter: string) {
  const [source, setSource] = useState(starter);
  const [editor, setEditor] = useState(() => freshEditor(0));
  const editorCallbacks =
    useRef<CodeEditorSession["editorCallbacks"]["current"]>(null);
  return {
    source,
    setSource,
    editorKey: editor.key,
    editorCallbacks,
    session: { ...editor, editorCallbacks, source },
    readSource: () => editor.editorState.current?.doc.toString() ?? source,
    replaceSource: (next: string) => {
      setSource(next);
      setEditor((current) => freshEditor(current.key + 1));
    },
  };
}
