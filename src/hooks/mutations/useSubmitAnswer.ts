"use client";

import { useQueryClient } from "@tanstack/react-query";
import { interviewKeys } from "@/lib/query-client";
import { useFinalizeInterview } from "@/hooks/mutations/useFinalizeInterview";
import { useInterviewFeedbackStream } from "@/hooks/streams/useInterviewFeedbackStream";
import type { FeedbackStreamInput } from "@/types/interview";

export function useSubmitAnswer() {
  const feedbackStream = useInterviewFeedbackStream();
  const finalizeInterview = useFinalizeInterview();
  const queryClient = useQueryClient();

  async function submitAnswer(input: FeedbackStreamInput) {
    const result = await feedbackStream.startStream(input);
    await finalizeInterview.mutateAsync({ sessionId: input.sessionId });
    await queryClient.invalidateQueries({ queryKey: interviewKeys.sessions() });
    return result;
  }

  return {
    ...feedbackStream,
    submitAnswer,
    isFinalizing: finalizeInterview.isPending,
  };
}