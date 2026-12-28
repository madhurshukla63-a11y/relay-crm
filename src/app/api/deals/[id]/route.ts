import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dealUpdateSchema } from "@/lib/validators";
import { STAGE_MAP, type DealStageId } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const deal = await prisma.deal.findUnique({
      where: { id },
      include: {
        company: true,
        contact: true,
        tasks: {
          include: {
            contact: { select: { id: true, firstName: true, lastName: true } },
          },
          orderBy: [{ status: "asc" }, { dueDate: "asc" }],
        },
        activities: {
          include: {
            contact: { select: { id: true, firstName: true, lastName: true } },
            company: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!deal) {
      return NextResponse.json({ error: "Deal not found" }, { status: 404 });
    }
    return NextResponse.json(deal);
  } catch (error) {
    console.error("GET /api/deals/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch deal" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = dealUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid deal data" },
        { status: 400 }
      );
    }

    const existing = await prisma.deal.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Deal not found" }, { status: 404 });
    }

    const data: Record<string, unknown> = { ...parsed.data };
    if ("expectedCloseDate" in parsed.data) {
      data.expectedCloseDate = parsed.data.expectedCloseDate
        ? new Date(parsed.data.expectedCloseDate)
        : null;
    }

    if (parsed.data.stage && parsed.data.stage !== existing.stage && parsed.data.probability === undefined) {
      data.probability = STAGE_MAP[parsed.data.stage as DealStageId]?.probability ?? existing.probability;
    }

    const updated = await prisma.deal.update({
      where: { id },
      data,
      include: {
        company: { select: { id: true, name: true, industry: true } },
        contact: {
          select: { id: true, firstName: true, lastName: true, email: true, jobTitle: true },
        },
        _count: { select: { tasks: true, activities: true } },
      },
    });

    if (parsed.data.stage && parsed.data.stage !== existing.stage) {
      const fromLabel = STAGE_MAP[existing.stage as DealStageId]?.label ?? existing.stage;
      const toLabel = STAGE_MAP[parsed.data.stage as DealStageId]?.label ?? parsed.data.stage;
      await prisma.activity.create({
        data: {
          type: "STAGE_CHANGE",
          title: `Moved deal from ${fromLabel} to ${toLabel}`,
          author: updated.owner,
          dealId: updated.id,
          companyId: updated.companyId,
          contactId: updated.contactId,
        },
      });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/deals/[id] error:", error);
    return NextResponse.json({ error: "Failed to update deal" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.deal.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/deals/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete deal" }, { status: 500 });
  }
}
