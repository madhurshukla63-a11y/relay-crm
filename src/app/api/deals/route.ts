import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dealSchema } from "@/lib/validators";
import { STAGE_MAP, type DealStageId } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import { differenceInDays } from "date-fns";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const search = (req.nextUrl.searchParams.get("search") ?? "").trim();
    const stage = (req.nextUrl.searchParams.get("stage") ?? "").trim();
    const priority = (req.nextUrl.searchParams.get("priority") ?? "").trim();
    const owner = (req.nextUrl.searchParams.get("owner") ?? "").trim();

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { company: { name: { contains: search, mode: "insensitive" } } },
        { contact: { firstName: { contains: search, mode: "insensitive" } } },
        { contact: { lastName: { contains: search, mode: "insensitive" } } },
      ];
    }
    if (stage) where.stage = stage;
    if (priority) where.priority = priority;
    if (owner) where.owner = owner;

    const deals = await prisma.deal.findMany({
      where,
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
        _count: { select: { tasks: true, activities: true } },
      },
      orderBy: [{ stage: "asc" }, { position: "asc" }, { updatedAt: "desc" }],
    });

    const now = new Date();
    const enriched = deals.map(({ activities, tasks, ...rest }) => {
      const lastActivityAt = activities[0]?.createdAt ?? rest.createdAt;
      return {
        ...rest,
        lastActivityAt: lastActivityAt.toISOString(),
        daysSinceActivity: Math.max(0, differenceInDays(now, lastActivityAt)),
        openTaskCount: tasks.length,
      };
    });

    return NextResponse.json(enriched);
  } catch (error) {
    console.error("GET /api/deals error:", error);
    return NextResponse.json({ error: "Failed to fetch deals" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = dealSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid deal data" },
        { status: 400 }
      );
    }

    const stageMeta = STAGE_MAP[parsed.data.stage as DealStageId];
    const maxPos = await prisma.deal.aggregate({
      where: { stage: parsed.data.stage },
      _max: { position: true },
    });

    const deal = await prisma.deal.create({
      data: {
        title: parsed.data.title,
        value: parsed.data.value,
        currency: parsed.data.currency,
        stage: parsed.data.stage,
        probability: parsed.data.probability ?? stageMeta?.probability ?? 15,
        expectedCloseDate: parsed.data.expectedCloseDate
          ? new Date(parsed.data.expectedCloseDate)
          : null,
        priority: parsed.data.priority,
        owner: parsed.data.owner,
        position: (maxPos._max.position ?? -1) + 1,
        description: parsed.data.description,
        companyId: parsed.data.companyId ?? null,
        contactId: parsed.data.contactId ?? null,
      },
      include: {
        company: { select: { id: true, name: true, industry: true } },
        contact: {
          select: { id: true, firstName: true, lastName: true, email: true, jobTitle: true },
        },
        _count: { select: { tasks: true, activities: true } },
      },
    });

    await prisma.activity.create({
      data: {
        type: "DEAL_CREATED",
        title: `Created deal: ${deal.title} (${formatCurrency(deal.value)})`,
        body: `Added to ${stageMeta?.label ?? deal.stage} stage.`,
        author: deal.owner,
        dealId: deal.id,
        companyId: deal.companyId,
        contactId: deal.contactId,
      },
    });

    return NextResponse.json(deal, { status: 201 });
  } catch (error) {
    console.error("POST /api/deals error:", error);
    return NextResponse.json({ error: "Failed to create deal" }, { status: 500 });
  }
}
