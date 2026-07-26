import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateInterviewQuestion } from "@/services/ai/interview-ai.service";
import { getRequestUserContext } from "@/services/auth/session";
import { createQuestionForSession, getInterviewSessionById, resolveUserIdForAuthProviderId } from "@/services/db/interview.repository";

const bodySchema = z.object({
  sessionId: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const userContext = getRequestUserContext();
  const userId = await resolveUserIdForAuthProviderId(userContext);
  const body = await request.json();
  const input = bodySchema.parse(body);

  const session = await getInterviewSessionById(userId, input.sessionId);
  if (!session) {
    return NextResponse.json({ message: "Session not found" }, { status: 404 });
  }

  const questionText = await generateInterviewQuestion({
    role: session.role,
    jobDescription: session.jobDescription,
  });

  const question = await createQuestionForSession({
    sessionId: session.id,
    text: questionText,
    type: "TECHNICAL",
  });

  return NextResponse.json({ question });
}