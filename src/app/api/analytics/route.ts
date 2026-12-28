import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  CONTACT_SOURCES,
  DEAL_STAGES,
  REP_QUOTAS,
  SALES_OWNERS,
} from "@/lib/constants";
import { endOfMonth, format, startOfMonth, subMonths } from "date-fns";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [deals, contacts, companies, activitiesCount, settings] =
      await Promise.all([
        prisma.deal.findMany({
          include: { company: { select: { id: true, name: true, industry: true } } },
        }),
        prisma.contact.findMany({ select: { id: true, source: true, status: true } }),
        prisma.company.findMany({
          include: { deals: { select: { value: true, stage: true } } },
        }),
        prisma.activity.count(),
        prisma.workspaceSettings.findUnique({ where: { id: "default" } }),
      ]);

    const monthlyQuota = settings?.monthlyQuota ?? 180000;
    const quarterlyQuota = settings?.quarterlyQuota ?? 520000;

    const openDeals = deals.filter((d) => d.stage !== "WON" && d.stage !== "LOST");
    const wonDeals = deals.filter((d) => d.stage === "WON");
    const lostDeals = deals.filter((d) => d.stage === "LOST");

    const openPipeline = openDeals.reduce((s, d) => s + d.value, 0);
    const totalRevenue = wonDeals.reduce((s, d) => s + d.value, 0);
    const weightedForecast = openDeals.reduce(
      (s, d) => s + (d.value * d.probability) / 100,
      0
    );
    const closedTotal = wonDeals.length + lostDeals.length;
    const winRate =
      closedTotal > 0 ? Math.round((wonDeals.length / closedTotal) * 100) : 0;

    // 6-month revenue & forecast trend
    const now = new Date();
    const monthlyTrend = Array.from({ length: 6 }, (_, i) => {
      const ref = subMonths(now, 5 - i);
      const start = startOfMonth(ref);
      const end = endOfMonth(ref);
      const mWon = wonDeals.filter((d) => {
        const dt = d.closedAt ?? d.expectedCloseDate ?? d.updatedAt;
        return dt >= start && dt <= end;
      });
      const mForecast = openDeals.filter(
        (d) => d.expectedCloseDate && d.expectedCloseDate >= start && d.expectedCloseDate <= end
      );
      return {
        month: format(ref, "MMM yy"),
        won: mWon.reduce((s, d) => s + d.value, 0),
        forecast: Math.round(
          mForecast.reduce((s, d) => s + (d.value * d.probability) / 100, 0)
        ),
        quota: monthlyQuota,
        count: mWon.length,
      };
    });

    // Stage funnel
    const totalValueAll = Math.max(
      deals.reduce((s, d) => s + d.value, 0),
      1
    );
    const stageFunnel = DEAL_STAGES.map((stage) => {
      const rows = deals.filter((d) => d.stage === stage.id);
      const value = rows.reduce((s, d) => s + d.value, 0);
      return {
        stage: stage.id,
        label: stage.label,
        color: stage.color,
        count: rows.length,
        value,
        avgValue: rows.length > 0 ? Math.round(value / rows.length) : 0,
        share: Math.round((value / totalValueAll) * 100),
      };
    });

    // Source performance
    const sourcePerformance = CONTACT_SOURCES.map((src) => {
      const rows = contacts.filter((c) => c.source === src.id);
      const customers = rows.filter((c) => c.status === "CUSTOMER").length;
      return {
        source: src.id,
        label: src.label,
        contacts: rows.length,
        customers,
        conversionRate:
          rows.length > 0 ? Math.round((customers / rows.length) * 100) : 0,
      };
    }).sort((a, b) => b.contacts - a.contacts);

    // Industry breakdown
    const industryMap = new Map<
      string,
      { industry: string; companies: number; openPipeline: number; wonRevenue: number }
    >();
    for (const c of companies) {
      const key = c.industry ?? "Other";
      const cur = industryMap.get(key) ?? {
        industry: key,
        companies: 0,
        openPipeline: 0,
        wonRevenue: 0,
      };
      cur.companies += 1;
      for (const d of c.deals) {
        if (d.stage === "WON") cur.wonRevenue += d.value;
        else if (d.stage !== "LOST") cur.openPipeline += d.value;
      }
      industryMap.set(key, cur);
    }
    const industryBreakdown = Array.from(industryMap.values()).sort(
      (a, b) => b.openPipeline + b.wonRevenue - (a.openPipeline + a.wonRevenue)
    );

    // Lost reasons
    const reasonMap = new Map<string, { reason: string; count: number; value: number }>();
    for (const d of lostDeals) {
      const key = d.lostReason?.trim() || "Unspecified";
      const cur = reasonMap.get(key) ?? { reason: key, count: 0, value: 0 };
      cur.count += 1;
      cur.value += d.value;
      reasonMap.set(key, cur);
    }
    const lostReasons = Array.from(reasonMap.values()).sort(
      (a, b) => b.value - a.value
    );

    // Rep leaderboard
    const owners = Array.from(
      new Set([...SALES_OWNERS, ...deals.map((d) => d.owner)])
    );
    const leaderboard = owners
      .map((owner) => {
        const own = deals.filter((d) => d.owner === owner);
        const w = own.filter((d) => d.stage === "WON");
        const l = own.filter((d) => d.stage === "LOST");
        const o = own.filter((d) => d.stage !== "WON" && d.stage !== "LOST");
        const wonRev = w.reduce((s, d) => s + d.value, 0);
        const quota = REP_QUOTAS[owner] ?? 100000;
        const closed = w.length + l.length;
        return {
          owner,
          wonRevenue: wonRev,
          openPipeline: o.reduce((s, d) => s + d.value, 0),
          weightedPipeline: Math.round(
            o.reduce((s, d) => s + (d.value * d.probability) / 100, 0)
          ),
          wonCount: w.length,
          openCount: o.length,
          lostCount: l.length,
          winRate: closed > 0 ? Math.round((w.length / closed) * 100) : 0,
          quota,
          attainment: quota > 0 ? Math.round((wonRev / quota) * 100) : 0,
        };
      })
      .sort((a, b) => b.wonRevenue - a.wonRevenue);

    return NextResponse.json({
      summary: {
        totalRevenue,
        openPipeline,
        weightedForecast,
        winRate,
        avgDealSize:
          openDeals.length > 0 ? Math.round(openPipeline / openDeals.length) : 0,
        avgWonSize:
          wonDeals.length > 0 ? Math.round(totalRevenue / wonDeals.length) : 0,
        dealsCount: deals.length,
        wonCount: wonDeals.length,
        lostCount: lostDeals.length,
        activitiesCount,
        quarterlyQuota,
        monthlyQuota,
      },
      monthlyTrend,
      stageFunnel,
      sourcePerformance,
      industryBreakdown,
      lostReasons,
      leaderboard,
    });
  } catch (error) {
    console.error("Analytics API error:", error);
    return NextResponse.json(
      { error: "Failed to load analytics" },
      { status: 500 }
    );
  }
}
