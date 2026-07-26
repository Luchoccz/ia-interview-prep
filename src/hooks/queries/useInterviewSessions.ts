"use client";

import { useQuery } from "@tanstack/react-query";
import { interviewKeys } from "@/lib/query-client";
import type { InterviewSessionRouteResponse } from "@/types/interview";

async function fetchInterviewSessions(): Promise<InterviewSessionRouteResponse> {
  const response = await fetch("/api/interview/sessions");
  if (!response.ok) {
    throw new Error("No se pudieron cargar las sesiones.");
  }

  return response.json() as Promise<InterviewSessionRouteResponse>;
}

export function useInterviewSessions() {
  return useQuery({
    queryKey: interviewKeys.sessions(),
    queryFn: fetchInterviewSessions,
  });
}