import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getRequestUserContext } from "@/services/auth/session";
import { prisma } from "@/services/db/prisma";
import {
  createInterviewSession,
  listInterviewSessions,
  resolveUserIdForAuthProviderId,
} from "@/services/db/interview.repository";
import { consumeInterviewCredit } from "@/services/rate-limit/credits.service";

const createSessionSchema = z.object({
  role: z.string().min(3),
  jobDescription: z.string().min(20),
});

export async function GET() {
  const userContext = getRequestUserContext();
  const userId = await resolveUserIdForAuthProviderId(userContext);
  const sessions = await listInterviewSessions(userId);
  return NextResponse.json({ sessions });
}

export async function POST(request: NextRequest) {
  const userContext = getRequestUserContext();
  const body = await request.json();
  const input = createSessionSchema.parse(body);

  await consumeInterviewCredit(userContext, prisma);
  const userId = await resolveUserIdForAuthProviderId(userContext);

  const session = await createInterviewSession({
    userId,
    role: input.role,
    jobDescription: input.jobDescription,
  });

  return NextResponse.json({ session });
}