import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getRequestUserContext } from "@/services/auth/session";
import { completeInterviewSession, getInterviewSessionById, resolveUserIdForAuthProviderId } from "@/services/db/interview.repository";

const paramsSchema = z.object({
  sessionId: z.string().min(1),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ sessionId: string }> },
) {
  const params = paramsSchema.parse(await context.params);
  const userContext = getRequestUserContext();
  const userId = await resolveUserIdForAuthProviderId(userContext);
  const session = await getInterviewSessionById(userId, params.sessionId);

  if (!session) {
    return NextResponse.json({ message: "Session not found" }, { status: 404 });
  }

  return NextResponse.json({ session });
}

export async function PATCH(
  _request: NextRequest,
  context: { params: Promise<{ sessionId: string }> },
) {
  const params = paramsSchema.parse(await context.params);
  const userContext = getRequestUserContext();
  const userId = await resolveUserIdForAuthProviderId(userContext);
  const session = await completeInterviewSession(userId, params.sessionId);

  if (!session) {
    return NextResponse.json({ message: "Session not found" }, { status: 404 });
  }

  return NextResponse.json({ session });
}