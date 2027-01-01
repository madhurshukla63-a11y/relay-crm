import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { differenceInDays, endOfDay, startOfDay } from "date-fns";

export const dynamic = "force-dynamic";

const STALE_DAYS_THRESHOLD = 7;

export async function GET() {
  try {
    const now = new Date();
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);

    const [openTasks, openDeals] = await Promise.all([
      prisma.task.findMany({
        where: { status: "OPEN", dueDate: { lte: todayEnd } },
        include: {
          company: { select: { id: true, name: true } },
          contact: { select: { id: true, firstName: true, lastName: true } },
          deal: { select: { id: true, title: true, stage: true } },
        },
        orderBy: [{ dueDate: "asc" }, { priority: "asc" }],
      }),
      prisma.deal.findMany({
        where: { stage: { notIn: ["WON", "LOST"] } },
        include: {
          company: { select: { id: true, name: true } },
          contact: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
          activities: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { createdAt: true },
          },
          tasks: {
            where: { status: "OPEN" },
            select: { id: true },
          },
        },
        orderBy: { value: "desc" },
      }),
    ]);

    const overdueTasks = openTasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < todayStart
    );
    const dueTodayTasks = openTasks.filter(
      (t) =>
        t.dueDate &&
        new Date(t.dueDate) >= todayStart &&
        new Date(t.dueDate) <= todayEnd
    );

    const staleDeals = openDeals
      .map((d) => {
        const lastActivityAt = d.activities[0]?.createdAt ?? d.createdAt;
        const daysSinceActivity = Math.max(0, differenceInDays(now, lastActivityAt));
        const hasOpenTask = d.tasks.length > 0;
        return {
          id: d.id,
          title: d.title,
          value: d.value,
          stage: d.stage,
          owner: d.owner,
          priority: d.priority,
          nextStep: d.nextStep,
          company: d.company,
          contact: d.contact,
          lastActivityAt: lastActivityAt.toISOString(),
          daysSinceActivity,
          hasOpenTask,
          reason:
            daysSinceActivity >= STALE_DAYS_THRESHOLD
              ? `No activity for ${daysSinceActivity}d`
              : !hasOpenTask
              ? "No follow-up task scheduled"
              : null,
        };
      })
      .filter((d) => d.reason !== null)
      .sort((a, b) => b.daysSinceActivity - a.daysSinceActivity);

    return NextResponse.json({
      counts: {
        overdue: overdueTasks.length,
        dueToday: dueTodayTasks.length,
        staleDeals: staleDeals.length,
        total: overdueTasks.length + dueTodayTasks.length + staleDeals.length,
      },
      overdueTasks,
      dueTodayTasks,
      staleDeals,
    });
  } catch (error) {
    console.error("GET /api/reminders error:", error);
    return NextResponse.json(
      { error: "Failed to load reminders" },
      { status: 500 }
    );
  }
}
