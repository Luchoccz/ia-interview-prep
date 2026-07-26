"use client";

import { useQuery } from "@tanstack/react-query";
import { interviewKeys } from "@/lib/query-client";
import type { CreditsStatus } from "@/types/interview";

async function fetchCredits(): Promise<{ credits: CreditsStatus }> {
  const response = await fetch("/api/credits");
  if (!response.ok) {
    throw new Error("No se pudieron cargar los creditos.");
  }

  return response.json() as Promise<{ credits: CreditsStatus }>;
}

export function useCredits() {
  return useQuery({
    queryKey: interviewKeys.credits(),
    queryFn: fetchCredits,
  });
}