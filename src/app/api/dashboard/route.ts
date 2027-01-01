import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEAL_STAGES, REP_QUOTAS, SALES_OWNERS } from "@/lib/constants";
import { format, startOfDay, subMonths, startOfMonth, endOfMonth, addDays, differenceInDays } from "date-fns";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [deals, openTasks, contactsCount, companiesCount, recentActivities, settings] =
      await Promise.all([
        prisma.deal.findMany({
          include: {
            company: { select: { id: true, name: true, industry: true } },
            contact: {
              select: { id: true, firstName: true, lastName: true, email: true, jobTitle: true },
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
        prisma.task.findMany({
          where: { status: "OPEN" },
          include: {
            company: { select: { id: true, name: true } },
            contact: { select: { id: true, firstName: true, lastName: true } },
            deal: { select: { id: true, title: true, stage: true } },
          },
          orderBy: [{ dueDate: "asc" }, { priority: "asc" }],
        }),
        prisma.contact.count(),
        prisma.company.count(),
        prisma.activity.findMany({
          include: {
            company: { select: { id: true, name: true } },
            contact: { select: { id: true, firstName: true, lastName: true } },
            deal: { select: { id: true, title: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
        prisma.workspaceSettings.findUnique({ where: { id: "default" } }),
      ]);

    const quarterlyQuota = settings?.quarterlyQuota ?? 520000;

    const openDeals = deals.filter((d) => d.stage !== "WON" && d.stage !== "LOST");
    const wonDeals = deals.filter((d) => d.stage === "WON");
    const lostDeals = deals.filter((d) => d.stage === "LOST");

    const openPipelineValue = openDeals.reduce((sum, d) => sum + d.value, 0);
    const weightedForecast = openDeals.reduce(
      (sum, d) => sum + (d.value * d.probability) / 100,
      0
    );
    const wonRevenue = wonDeals.reduce((sum, d) => sum + d.value, 0);
    const closedCount = wonDeals.length + lostDeals.length;
    const winRate = closedCount > 0 ? Math.round((wonDeals.length / closedCount) * 100) : 0;
    const avgDealSize = openDeals.length > 0 ? Math.round(openPipelineValue / openDeals.length) : 0;
    const quotaAttainment =
      quarterlyQuota > 0 ? Math.min(200, Math.round((wonRevenue / quarterlyQuota) * 100)) : 0;

    const todayStart = startOfDay(new Date());
    const overdueTasksCount = openTasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < todayStart
    ).length;

    const stageBreakdown = DEAL_STAGES.map((stage) => {
      const stageDeals = deals.filter((d) => d.stage === stage.id);
      return {
        stage: stage.id,
        label: stage.label,
        color: stage.color,
        count: stageDeals.length,
        value: stageDeals.reduce((sum, d) => sum + d.value, 0),
        weightedValue: stageDeals.reduce(
          (sum, d) => sum + (d.value * d.probability) / 100,
          0
        ),
      };
    });

    // Monthly trend for last 6 months
    const now = new Date();
    const monthlyTrend = Array.from({ length: 6 }, (_, i) => {
      const ref = subMonths(now, 5 - i);
      const start = startOfMonth(ref);
      const end = endOfMonth(ref);
      const monthWon = wonDeals.filter((d) => {
        const dt = d.closedAt ?? d.expectedCloseDate ?? d.updatedAt;
        return dt >= start && dt <= end;
      });
      const monthForecast = openDeals.filter((d) => {
        const dt = d.expectedCloseDate;
        return dt && dt >= start && dt <= end;
      });
      return {
        month: format(ref, "MMM"),
        won: monthWon.reduce((s, d) => s + d.value, 0),
        forecast: Math.round(
          monthForecast.reduce((s, d) => s + (d.value * d.probability) / 100, 0)
        ),
        count: monthWon.length,
      };
    });

    // Rep leaderboard
    const owners = Array.from(
      new Set([...SALES_OWNERS, ...deals.map((d) => d.owner)])
    );
    const leaderboard = owners
      .map((owner) => {
        const ownDeals = deals.filter((d) => d.owner === owner);
        const ownWon = ownDeals.filter((d) => d.stage === "WON");
        const ownOpen = ownDeals.filter(
          (d) => d.stage !== "WON" && d.stage !== "LOST"
        );
        const wonRev = ownWon.reduce((s, d) => s + d.value, 0);
        const quota = REP_QUOTAS[owner] ?? 100000;
        return {
          owner,
          wonRevenue: wonRev,
          openPipeline: ownOpen.reduce((s, d) => s + d.value, 0),
          wonCount: ownWon.length,
          openCount: ownOpen.length,
          quota,
          attainment: quota > 0 ? Math.round((wonRev / quota) * 100) : 0,
        };
      })
      .sort((a, b) => b.wonRevenue - a.wonRevenue);

    // Deals closing within next 16 days
    const soonLimit = addDays(now, 16);
    const closingSoonDeals = openDeals
      .filter((d) => d.expectedCloseDate && d.expectedCloseDate <= soonLimit)
      .sort(
        (a, b) =>
          (a.expectedCloseDate?.getTime() ?? 0) -
          (b.expectedCloseDate?.getTime() ?? 0)
      )
      .slice(0, 5);

    // Deals needing follow-up (no activity for 7+ days OR no open follow-up task)
    const needsFollowUpDeals = openDeals
      .map(({ activities, tasks, ...d }) => {
        const lastActivityAt = activities[0]?.createdAt ?? d.createdAt;
        const daysSinceActivity = Math.max(0, differenceInDays(now, lastActivityAt));
        return {
          ...d,
          lastActivityAt: lastActivityAt.toISOString(),
          daysSinceActivity,
          openTaskCount: tasks.length,
        };
      })
      .filter((d) => d.daysSinceActivity >= 7 || d.openTaskCount === 0)
      .sort((a, b) => b.daysSinceActivity - a.daysSinceActivity);

    const sanitizeDeal = (d: (typeof deals)[number]) => {
      const { activities: _a, tasks: _t, ...rest } = d;
      void _a;
      void _t;
      return rest;
    };

    return NextResponse.json({
      kpis: {
        openPipelineValue,
        weightedForecast,
        wonRevenue,
        wonCount: wonDeals.length,
        lostCount: lostDeals.length,
        openDealsCount: openDeals.length,
        winRate,
        avgDealSize,
        openTasksCount: openTasks.length,
        overdueTasksCount,
        needsFollowUpCount: needsFollowUpDeals.length,
        contactsCount,
        companiesCount,
        quarterlyQuota,
        quotaAttainment,
      },
      stageBreakdown,
      monthlyTrend,
      leaderboard,
      closingSoonDeals: closingSoonDeals.map(sanitizeDeal),
      needsFollowUpDeals: needsFollowUpDeals.slice(0, 5),
      upcomingTasks: openTasks.slice(0, 6),
      recentActivities,
      topDeals: openDeals.slice(0, 5).map(sanitizeDeal),
    });
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}
