import { prisma } from "../lib/prisma";
import { env } from "../lib/env";
import { HttpError } from "../lib/http";

function monthStart() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export async function getUsage(userId: string) {
  const used = await prisma.usageEvent.count({ where: { userId, createdAt: { gte: monthStart() } } });
  return { used: Math.min(used, env.freeMonthlyLimit), limit: env.freeMonthlyLimit };
}

/** Reserves one analysis before calling the AI, so parallel requests cannot exceed the limit. */
export async function reserveAnalysis(userId: string) {
  const event = await prisma.usageEvent.create({ data: { userId } });
  const used = await prisma.usageEvent.count({ where: { userId, createdAt: { gte: monthStart() } } });
  const release = () => prisma.usageEvent.delete({ where: { id: event.id } });
  if (used > env.freeMonthlyLimit) {
    await release();
    throw new HttpError(429, `You have used all ${env.freeMonthlyLimit} free analyses this month.`);
  }
  return release;
}
