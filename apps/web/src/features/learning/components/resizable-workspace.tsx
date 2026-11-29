"use client";
import {
  type PanelImperativeHandle,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@workspace/ui/components/resizable";
import {
  type ReactNode,
  type Ref,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { fitLayout } from "../lib/layout";
import type { LayoutPreferences } from "../lib/types";

const flowStyle = { height: "auto", gap: 12 };

export interface WorkspaceHandle {
  capture: () => void;
}
export function ResizableWorkspace({
  lesson,
  code,
  output,
  flow,
  toolsPanel,
  preferences,
  width,
  height,
  onSave,
  apiRef,
}: {
  lesson: ReactNode;
  code: ReactNode;
  output?: ReactNode;
  flow: boolean;
  toolsPanel?: ReactNode;
  preferences: LayoutPreferences;
  width: number;
  height: number;
  onSave: (p: Partial<LayoutPreferences>) => void;
  apiRef: Ref<WorkspaceHandle>;
}) {
  const left = useRef<PanelImperativeHandle>(null);
  const editor = useRef<PanelImperativeHandle>(null);
  const right = useRef<PanelImperativeHandle>(null);
  const capture = useRef<{ left: number; right: number } | null>(null);
  const desired = useRef(preferences);
  desired.current = preferences;
  const hasToolsPanel = Boolean(toolsPanel);
  const fitted = fitLayout(preferences, width, height, hasToolsPanel);
  useImperativeHandle(
    apiRef,
    () => ({
      capture: () => {
        capture.current = {
          left:
            left.current?.getSize().inPixels || desired.current.lessonWidthPx,
          right:
            right.current?.getSize().inPixels ||
            desired.current.lastTutorWidthPx,
        };
      },
    }),
    [],
  );
  useEffect(() => {
    if (flow) {
      capture.current = null;
      return;
    }
    const requested = capture.current;
    capture.current = null;
    const p = fitLayout(
      {
        ...desired.current,
        ...(requested
          ? {
              lessonWidthPx: requested.left,
              lastTutorWidthPx: requested.right,
            }
          : {}),
      },
      width,
      height,
      hasToolsPanel,
    );
    let frame = 0;
    let attempts = 0;
    const apply = () => {
      if (
        !left.current?.getSize().inPixels ||
        (hasToolsPanel && !right.current?.getSize().inPixels)
      ) {
        if (attempts++ < 12) frame = requestAnimationFrame(apply);
        return;
      }
      left.current.resize(`${p.lessonWidthPx}px`);
      if (hasToolsPanel) right.current?.resize(`${p.lastTutorWidthPx}px`);
      editor.current?.resize(`${p.codeSharePercent}%`);
    };
    frame = requestAnimationFrame(apply);
    return () => cancelAnimationFrame(frame);
  }, [flow, hasToolsPanel, width, height]);
  return (
    <ResizablePanelGroup
      id="learning-columns"
      orientation={flow ? "vertical" : "horizontal"}
      disabled={flow}
      className={flow ? "mx-auto max-w-3xl" : undefined}
      style={flow ? flowStyle : undefined}
      resizeTargetMinimumSize={{ coarse: 24, fine: 10 }}
      onLayoutChanged={(_, meta) => {
        if (!flow && meta.isUserInteraction)
          onSave({
            lessonWidthPx:
              left.current?.getSize().inPixels ?? preferences.lessonWidthPx,
            ...(right.current
              ? { lastTutorWidthPx: right.current.getSize().inPixels }
              : {}),
          });
      }}
    >
      <ResizablePanel
        id="lesson"
        panelRef={left}
        defaultSize={flow ? undefined : `${fitted.lessonWidthPx}px`}
        minSize={flow ? undefined : "280px"}
        maxSize={
          flow
            ? undefined
            : `${Math.min(440, width - 490 - (hasToolsPanel ? 266 : 0))}px`
        }
        groupResizeBehavior={flow ? undefined : "preserve-pixel-size"}
      >
        {lesson}
      </ResizablePanel>
      {!flow && (
        <ResizableHandle withHandle aria-label="Resize description and code" />
      )}
      <ResizablePanel id="center" minSize={flow ? undefined : "480px"}>
        {output ? (
          <ResizablePanelGroup
            id="learning-center"
            orientation="vertical"
            disabled={flow}
            style={flow ? flowStyle : undefined}
            resizeTargetMinimumSize={{ coarse: 24, fine: 10 }}
            onLayoutChanged={(layout, meta) => {
              if (!flow && meta.isUserInteraction && layout.code !== undefined)
                onSave({ codeSharePercent: layout.code });
            }}
          >
            <ResizablePanel
              id="code"
              panelRef={editor}
              defaultSize={flow ? undefined : `${fitted.codeSharePercent}%`}
              minSize={flow ? undefined : "240px"}
            >
              {code}
            </ResizablePanel>
            {!flow && (
              <ResizableHandle
                withHandle
                aria-label="Resize code and results"
              />
            )}
            <ResizablePanel id="results" minSize={flow ? undefined : "260px"}>
              {output}
            </ResizablePanel>
          </ResizablePanelGroup>
        ) : (
          code
        )}
      </ResizablePanel>
      {toolsPanel && (
        <>
          <ResizableHandle
            withHandle
            aria-label="Resize code and workspace tools"
          />
          <ResizablePanel
            id="tools"
            panelRef={right}
            defaultSize={`${fitted.lastTutorWidthPx}px`}
            minSize="256px"
            maxSize="360px"
            groupResizeBehavior="preserve-pixel-size"
          >
            {toolsPanel}
          </ResizablePanel>
        </>
      )}
    </ResizablePanelGroup>
  );
}
