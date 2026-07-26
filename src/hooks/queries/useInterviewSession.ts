"use client";

import { useQuery } from "@tanstack/react-query";
import { interviewKeys } from "@/lib/query-client";
import type { InterviewSessionDetailRouteResponse } from "@/types/interview";

async function fetchInterviewSession(sessionId: string): Promise<InterviewSessionDetailRouteResponse> {
  const response = await fetch(`/api/interview/sessions/${sessionId}`);
  if (!response.ok) {
    throw new Error("No se pudo cargar la sesion.");
  }

  return response.json() as Promise<InterviewSessionDetailRouteResponse>;
}

export function useInterviewSession(sessionId: string | null) {
  return useQuery({
    queryKey: sessionId ? interviewKeys.session(sessionId) : interviewKeys.session("placeholder"),
    queryFn: async () => {
      if (!sessionId) {
        throw new Error("Session id is required.");
      }

      return fetchInterviewSession(sessionId);
    },
    enabled: sessionId !== null,
  });
}