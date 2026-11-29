"use client";

import dynamic from "next/dynamic";

const Workspace = dynamic(
  () => import("./react-playground").then((module) => module.ReactPlayground),
  {
    ssr: false,
    loading: () => (
      <p role="status" className="p-6 text-muted-foreground">
        Loading React Playground…
      </p>
    ),
  },
);

export function ReactPlaygroundClient() {
  return <Workspace />;
}
