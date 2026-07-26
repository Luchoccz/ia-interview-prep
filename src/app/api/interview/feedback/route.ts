import { NextRequest } from "next/server";
import { z } from "zod";
import { createInterviewFeedbackStream } from "@/services/ai/feedback-stream.service";
import { getRequestUserContext } from "@/services/auth/session";
import { completeInterviewSession, createFeedbackForQuestion, getInterviewSessionById, resolveUserIdForAuthProviderId } from "@/services/db/interview.repository";

const feedbackSchema = z.object({
  sessionId: z.string().min(1),
  questionId: z.string().min(1),
  role: z.string().min(1),
  jobDescription: z.string().min(20),
  question: z.string().min(5),
  answer: z.string().min(5),
});

export async function POST(request: NextRequest) {
  const userContext = getRequestUserContext();
  const userId = await resolveUserIdForAuthProviderId(userContext);
  const body = await request.json();
  const input = feedbackSchema.parse(body);

  const session = await getInterviewSessionById(userId, input.sessionId);
  if (!session) {
    return new Response("Session not found", { status: 404 });
  }

  const stream = createInterviewFeedbackStream({
    role: input.role,
    jobDescription: input.jobDescription,
    question: input.question,
    answer: input.answer,
    onFinish: async (finalText, parsedFeedback) => {
      await createFeedbackForQuestion({
        sessionId: input.sessionId,
        questionId: input.questionId,
        answer: input.answer,
        score: parsedFeedback.score,
        strengths: parsedFeedback.strengths,
        improvements: parsedFeedback.improvements,
        modelAnswer: parsedFeedback.modelAnswer,
        nextStep: parsedFeedback.nextStep,
        rawResponse: finalText,
      });

      await completeInterviewSession(userId, input.sessionId, parsedFeedback.score);
    },
  });

  return stream.toTextStreamResponse();
}