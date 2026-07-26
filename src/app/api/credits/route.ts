import { NextResponse } from "next/server";
import { getRequestUserContext } from "@/services/auth/session";
import { prisma } from "@/services/db/prisma";
import { getCreditStatus } from "@/services/rate-limit/credits.service";

export async function GET() {
  const userContext = getRequestUserContext();
  const status = await getCreditStatus(userContext, prisma);
  return NextResponse.json({ credits: status });
}