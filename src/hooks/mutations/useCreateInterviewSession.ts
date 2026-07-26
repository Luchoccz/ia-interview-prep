"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { interviewKeys } from "@/lib/query-client";
import { requestJson } from "@/lib/fetcher";
import type { CreateInterviewSessionInput, CreateInterviewSessionResponse } from "@/types/interview";

async function createInterviewSession(input: CreateInterviewSessionInput): Promise<CreateInterviewSessionResponse> {
  return requestJson<CreateInterviewSessionResponse>("/api/interview/sessions", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function useCreateInterviewSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createInterviewSession,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: interviewKeys.sessions() });
      await queryClient.invalidateQueries({ queryKey: interviewKeys.credits() });
    },
  });
}