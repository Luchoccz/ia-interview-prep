"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import type { FeedbackStreamInput } from "@/types/interview";
import type { InterviewFeedback, InterviewFeedbackStreamState } from "@/types/feedback";

function safeParseFeedback(text: string): InterviewFeedback | null {
  try {
    const parsed = JSON.parse(text) as InterviewFeedback;
    if (
      typeof parsed.score === "number" &&
      Array.isArray(parsed.strengths) &&
      Array.isArray(parsed.improvements) &&
      typeof parsed.modelAnswer === "string" &&
      typeof parsed.nextStep === "string"
    ) {
      return parsed;
    }
  } catch {
    return null;
  }

  return null;
}

export function useInterviewFeedbackStream() {
  const [streamState, setStreamState] = useState<InterviewFeedbackStreamState>({
    text: "",
    parsedFeedback: null,
    status: "idle",
    error: null,
  });

  const mutation = useMutation({
    mutationFn: async (input: FeedbackStreamInput) => {
      setStreamState({ text: "", parsedFeedback: null, status: "streaming", error: null });

      const response = await fetch("/api/interview/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (!response.ok || !response.body) {
        throw new Error("No se pudo iniciar el streaming de feedback.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let completedText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          break;
        }

        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          completedText += chunk;
          setStreamState((current) => ({
            ...current,
            text: current.text + chunk,
          }));
        }
      }

      const parsedFeedback = safeParseFeedback(completedText);

      setStreamState((current) => ({
        ...current,
        text: completedText,
        parsedFeedback,
        status: "success",
      }));

      return { completedText, parsedFeedback };
    },
    onError: (error: Error) => {
      setStreamState({
        text: "",
        parsedFeedback: null,
        status: "error",
        error: error.message,
      });
    },
  });

  return {
    ...streamState,
    startStream: mutation.mutateAsync,
    reset: () =>
      setStreamState({
        text: "",
        parsedFeedback: null,
        status: "idle",
        error: null,
      }),
  };
}