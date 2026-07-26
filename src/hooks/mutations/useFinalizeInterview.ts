"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { interviewKeys } from "@/lib/query-client";

interface FinalizeInterviewInput {
  sessionId: string;
}

async function finalizeInterview(input: FinalizeInterviewInput): Promise<void> {
  const response = await fetch(`/api/interview/sessions/${input.sessionId}`, {
    method: "PATCH",
  });

  if (!response.ok) {
    throw new Error("No se pudo finalizar la entrevista.");
  }
}

export function useFinalizeInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: finalizeInterview,
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: interviewKeys.sessions() });
      await queryClient.invalidateQueries({ queryKey: interviewKeys.session(variables.sessionId) });
      await queryClient.invalidateQueries({ queryKey: interviewKeys.credits() });
    },
  });
}