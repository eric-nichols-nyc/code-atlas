"use client";

import {
  SandpackProvider,
  type SandpackTheme,
  useSandpackClient,
} from "@codesandbox/sandpack-react";
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
} from "react";

export const REACT_PREVIEW_DEADLINE_MS = 30_000;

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

const setup = { dependencies: { react: "19.3.1", "react-dom": "19.3.1" } };
const options = {
  initMode: "immediate",
  autorun: false,
  bundlerTimeOut: REACT_PREVIEW_DEADLINE_MS,
} as const;

export function ReactPreviewProvider({
  code,
  css,
  children,
  style,
}: {
  code: string;
  css: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  const files = useMemo(
    () => ({ "/App.tsx": code, "/styles.css": { code: css, hidden: true } }),
    [code, css],
  );
  return (
    <SandpackProvider
      template="react-ts"
      theme={theme}
      customSetup={setup}
      files={files}
      options={options}
      style={style}
    >
      {children}
    </SandpackProvider>
  );
}

export function ReactPreviewFrame({ className }: { className?: string }) {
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
      className={className}
    />
  );
}
