"use client";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@workspace/ui/components/resizable";
import { type ReactNode, useState, useSyncExternalStore } from "react";

const desktop = "(min-width: 48rem)";
const paneSizes = {
  workspace: {
    first: "editor",
    second: "output",
    direction: "horizontal",
    label: "Resize editor and output",
    share: 200 / 3,
    firstMin: "300px",
    secondMin: "248px",
  },
  output: {
    first: "preview",
    second: "console",
    direction: "vertical",
    label: "Resize preview and console",
    share: 68,
    firstMin: "200px",
    secondMin: "126px",
  },
} as const;

function subscribe(onChange: () => void) {
  const viewport = window.matchMedia(desktop);
  viewport.addEventListener("change", onChange);
  return () => viewport.removeEventListener("change", onChange);
}

export function usePlaygroundFlow() {
  return useSyncExternalStore(
    subscribe,
    () => !window.matchMedia(desktop).matches,
    () => true,
  );
}

export function ReactPlaygroundSplit({
  kind,
  flow,
  first,
  second,
}: {
  kind: keyof typeof paneSizes;
  flow: boolean;
  first: ReactNode;
  second: ReactNode;
}) {
  const sizes = paneSizes[kind];
  const firstId = `react-playground-${sizes.first}`;
  const key = `code-atlas:react-playground:${kind}:v1`;
  const [share, setShare] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(key));
      if (saved > 0 && saved < 100) return saved;
    } catch {
      // Pane sizes remain adjustable when browser storage is unavailable.
    }
    return sizes.share;
  });

  return (
    <ResizablePanelGroup
      id={`react-playground-${kind}-split`}
      orientation={flow ? "vertical" : sizes.direction}
      disabled={flow}
      style={flow ? { height: "auto", gap: 12 } : undefined}
      resizeTargetMinimumSize={{ coarse: 24, fine: 10 }}
      onLayoutChanged={(layout, meta) => {
        if (flow || !meta.isUserInteraction) return;
        const nextShare = (meta.requestedLayout ?? layout)[firstId];
        if (nextShare === undefined || nextShare <= 0 || nextShare >= 100)
          return;
        setShare(nextShare);
        try {
          localStorage.setItem(key, String(nextShare));
        } catch {
          // Keep the current layout for this visit.
        }
      }}
    >
      <ResizablePanel
        id={firstId}
        defaultSize={flow ? undefined : `${share}%`}
        minSize={flow ? undefined : sizes.firstMin}
      >
        {first}
      </ResizablePanel>
      {!flow && (
        <ResizableHandle
          withHandle
          aria-label={sizes.label}
          onPointerDown={(event) => {
            // Keep the drag when the pointer crosses into the preview iframe.
            if (event.button === 0)
              event.currentTarget.setPointerCapture(event.pointerId);
          }}
        />
      )}
      <ResizablePanel
        id={`react-playground-${sizes.second}`}
        minSize={flow ? undefined : sizes.secondMin}
      >
        {second}
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
