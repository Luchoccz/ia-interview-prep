"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { interviewKeys } from "@/lib/query-client";
import { requestJson } from "@/lib/fetcher";
import type { GenerateQuestionResponse } from "@/types/interview";

interface GenerateQuestionInput {
  sessionId: string;
}

async function generateQuestion(input: GenerateQuestionInput): Promise<GenerateQuestionResponse> {
  return requestJson<GenerateQuestionResponse>("/api/interview/generate-question", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function useGenerateQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: generateQuestion,
    onSuccess: async (response, variables) => {
      await queryClient.invalidateQueries({ queryKey: interviewKeys.session(variables.sessionId) });
      await queryClient.invalidateQueries({ queryKey: interviewKeys.sessions() });
      return response;
    },
  });
}