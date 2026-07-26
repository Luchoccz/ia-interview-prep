import type { PrismaClient } from "@prisma/client";
import type { RequestUserContext } from "@/services/auth/session";
import { resolveUserIdForAuthProviderId } from "@/services/db/interview.repository";
import type { CreditsStatus } from "@/types/interview";

const FREE_MONTHLY_LIMIT = 3;
const DEMO_MONTHLY_LIMIT = 1;

function getPeriodKey(date = new Date()): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function getLimit(plan: RequestUserContext["plan"]): number | null {
  if (plan === "PREMIUM") {
    return null;
  }

  if (plan === "DEMO") {
    return DEMO_MONTHLY_LIMIT;
  }

  return FREE_MONTHLY_LIMIT;
}

export async function getCreditStatus(
  userContext: RequestUserContext,
  prisma: PrismaClient,
): Promise<CreditsStatus> {
  const limit = getLimit(userContext.plan);

  if (limit === null) {
    return {
      plan: userContext.plan,
      limit: null,
      used: 0,
      remaining: null,
      resetAt: null,
    };
  }

  const userId = await resolveUserIdForAuthProviderId(userContext);
  const period = getPeriodKey();
  const counter = await prisma.usageCounter.findUnique({
    where: {
      userId_period: {
        userId,
        period,
      },
    },
  });

  const used = counter?.usedCount ?? 0;

  return {
    plan: userContext.plan,
    limit,
    used,
    remaining: Math.max(limit - used, 0),
    resetAt: null,
  };
}

export async function consumeInterviewCredit(
  userContext: RequestUserContext,
  prisma: PrismaClient,
): Promise<CreditsStatus> {
  const limit = getLimit(userContext.plan);

  if (limit === null) {
    return {
      plan: userContext.plan,
      limit: null,
      used: 0,
      remaining: null,
      resetAt: null,
    };
  }

  const userId = await resolveUserIdForAuthProviderId(userContext);
  const period = getPeriodKey();

  const counter = await prisma.usageCounter.findUnique({
    where: {
      userId_period: {
        userId,
        period,
      },
    },
  });

  const used = counter?.usedCount ?? 0;

  if (used >= limit) {
    throw new Error("Credit limit reached");
  }

  const updated = counter
    ? await prisma.usageCounter.update({
        where: {
          userId_period: {
            userId,
            period,
          },
        },
        data: { usedCount: { increment: 1 } },
      })
    : await prisma.usageCounter.create({
        data: {
          userId,
          period,
          usedCount: 1,
        },
      });

  return {
    plan: userContext.plan,
    limit,
    used: updated.usedCount,
    remaining: Math.max(limit - updated.usedCount, 0),
    resetAt: null,
  };
}