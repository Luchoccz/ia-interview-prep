import type { Prisma } from "@prisma/client";
import { prisma } from "@/services/db/prisma";
import type { RequestUserContext } from "@/services/auth/session";
import type {
  InterviewQuestion,
  InterviewSessionDetail,
  InterviewSessionSummary,
  QuestionType,
} from "@/types/interview";

export async function resolveUserIdForAuthProviderId(userContext: RequestUserContext): Promise<string> {
  const user = await prisma.user.upsert({
    where: { authProviderId: userContext.authProviderId },
    update: {
      email: userContext.email,
      plan: userContext.plan,
    },
    create: {
      authProviderId: userContext.authProviderId,
      email: userContext.email,
      plan: userContext.plan,
    },
    select: { id: true },
  });

  return user.id;
}

export async function createInterviewSession(input: {
  userId: string;
  role: string;
  jobDescription: string;
}): Promise<InterviewSessionSummary> {
  const session = await prisma.interviewSession.create({
    data: {
      userId: input.userId,
      role: input.role,
      jobDescription: input.jobDescription,
    },
    select: {
      id: true,
      role: true,
      status: true,
      score: true,
      createdAt: true,
      completedAt: true,
      questions: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          id: true,
          text: true,
          type: true,
          createdAt: true,
        },
      },
    },
  });

  return {
    id: session.id,
    role: session.role,
    status: session.status,
    score: session.score,
    createdAt: session.createdAt.toISOString(),
    completedAt: session.completedAt?.toISOString() ?? null,
    latestQuestion: session.questions[0]
      ? {
          id: session.questions[0].id,
          text: session.questions[0].text,
          type: session.questions[0].type,
          createdAt: session.questions[0].createdAt.toISOString(),
        }
      : null,
  };
}

export async function listInterviewSessions(userId: string): Promise<InterviewSessionSummary[]> {
  const sessions = await prisma.interviewSession.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      questions: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { id: true, text: true, type: true, createdAt: true },
      },
    },
  });

  return sessions.map((session) => ({
    id: session.id,
    role: session.role,
    status: session.status,
    score: session.score,
    createdAt: session.createdAt.toISOString(),
    completedAt: session.completedAt?.toISOString() ?? null,
    latestQuestion: session.questions[0]
      ? {
          id: session.questions[0].id,
          text: session.questions[0].text,
          type: session.questions[0].type,
          createdAt: session.questions[0].createdAt.toISOString(),
        }
      : null,
  }));
}

export async function getInterviewSessionById(
  userId: string,
  sessionId: string,
): Promise<InterviewSessionDetail | null> {
  const session = await prisma.interviewSession.findFirst({
    where: { id: sessionId, userId },
    include: {
      questions: {
        orderBy: { createdAt: "asc" },
        select: { id: true, text: true, type: true, createdAt: true },
      },
      feedbacks: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          score: true,
          strengths: true,
          improvements: true,
          modelAnswer: true,
          nextStep: true,
          createdAt: true,
        },
      },
    },
  });

  if (!session) {
    return null;
  }

  const latestQuestion = session.questions.at(-1);

  return {
    id: session.id,
    role: session.role,
    jobDescription: session.jobDescription,
    status: session.status,
    score: session.score,
    createdAt: session.createdAt.toISOString(),
    completedAt: session.completedAt?.toISOString() ?? null,
    latestQuestion: latestQuestion
      ? {
          id: latestQuestion.id,
          text: latestQuestion.text,
          type: latestQuestion.type,
          createdAt: latestQuestion.createdAt.toISOString(),
        }
      : null,
    feedbacks: session.feedbacks.map((feedback) => ({
      id: feedback.id,
      score: feedback.score,
      strengths: normalizeJsonArray(feedback.strengths),
      improvements: normalizeJsonArray(feedback.improvements),
      modelAnswer: feedback.modelAnswer,
      nextStep: feedback.nextStep,
    })),
  };
}

export async function createQuestionForSession(input: {
  sessionId: string;
  text: string;
  type: QuestionType;
}): Promise<InterviewQuestion> {
  const question = await prisma.question.create({
    data: {
      sessionId: input.sessionId,
      text: input.text,
      type: input.type,
    },
    select: {
      id: true,
      text: true,
      type: true,
      createdAt: true,
    },
  });

  return {
    id: question.id,
    text: question.text,
    type: question.type,
    createdAt: question.createdAt.toISOString(),
  };
}

export async function createFeedbackForQuestion(input: {
  sessionId: string;
  questionId: string;
  answer: string;
  score: number;
  strengths: string[];
  improvements: string[];
  modelAnswer: string;
  nextStep: string;
  rawResponse: string;
}): Promise<void> {
  await prisma.feedback.create({
    data: {
      sessionId: input.sessionId,
      questionId: input.questionId,
      answer: input.answer,
      score: input.score,
      strengths: input.strengths as Prisma.InputJsonValue,
      improvements: input.improvements as Prisma.InputJsonValue,
      modelAnswer: input.modelAnswer,
      nextStep: input.nextStep,
      rawResponse: input.rawResponse,
    },
  });
}

export async function completeInterviewSession(
  userId: string,
  sessionId: string,
  score?: number,
): Promise<InterviewSessionSummary | null> {
  const session = await prisma.interviewSession.findFirst({
    where: { id: sessionId, userId },
    select: { id: true },
  });

  if (!session) {
    return null;
  }

  const updated = await prisma.interviewSession.update({
    where: { id: sessionId },
    data: {
      status: "COMPLETED",
      completedAt: new Date(),
      score,
    },
    select: {
      id: true,
      role: true,
      status: true,
      score: true,
      createdAt: true,
      completedAt: true,
      questions: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { id: true, text: true, type: true, createdAt: true },
      },
    },
  });

  return {
    id: updated.id,
    role: updated.role,
    status: updated.status,
    score: updated.score,
    createdAt: updated.createdAt.toISOString(),
    completedAt: updated.completedAt?.toISOString() ?? null,
    latestQuestion: updated.questions[0]
      ? {
          id: updated.questions[0].id,
          text: updated.questions[0].text,
          type: updated.questions[0].type,
          createdAt: updated.questions[0].createdAt.toISOString(),
        }
      : null,
  };
}

function normalizeJsonArray(value: Prisma.JsonValue): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }

  return [];
}