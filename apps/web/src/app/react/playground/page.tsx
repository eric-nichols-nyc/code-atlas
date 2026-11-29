import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthSetup } from "@/components/auth-setup";
import { ReactPlaygroundClient } from "@/features/react-playground/components/react-playground-client";
import { isReactPilotAvailable } from "@/features/react-sandbox/lib/availability";
import { isAuthConfigured } from "@/lib/auth";
import { requirePageLearner } from "@/lib/auth/server";

export const metadata: Metadata = { title: "React Playground | Code Atlas" };

export default async function ReactPlaygroundPage() {
  if (!isReactPilotAvailable()) notFound();
  if (!isAuthConfigured()) return <AuthSetup />;
  await requirePageLearner();
  return <ReactPlaygroundClient />;
}
