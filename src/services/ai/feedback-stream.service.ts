import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";
import {
  buildFeedbackSystemPrompt,
  buildFeedbackUserPrompt,
} from "@/services/ai/interview-prompts";
import type { InterviewFeedback } from "@/types/feedback";

export function parseInterviewFeedback(text: string): InterviewFeedback {
  const parsed = JSON.parse(text) as InterviewFeedback;

  return {
    score: parsed.score,
    strengths: parsed.strengths,
    improvements: parsed.improvements,
    modelAnswer: parsed.modelAnswer,
    nextStep: parsed.nextStep,
  };
}

export function createInterviewFeedbackStream(params: {
  role: string;
  jobDescription: string;
  question: string;
  answer: string;
  onFinish: (finalText: string, parsedFeedback: InterviewFeedback) => Promise<void>;
}) {
  return streamText({
    model: openai("gpt-4o-mini"),
    system: buildFeedbackSystemPrompt(),
    prompt: buildFeedbackUserPrompt({
      role: params.role,
      jobDescription: params.jobDescription,
      question: params.question,
      answer: params.answer,
    }),
    temperature: 0.2,
    onFinish: async ({ text }) => {
      const parsedFeedback = parseInterviewFeedback(text);
      await params.onFinish(text, parsedFeedback);
    },
  });
}