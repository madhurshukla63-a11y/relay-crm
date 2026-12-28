import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dealStageSchema } from "@/lib/validators";
import { STAGE_MAP, type DealStageId } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = dealStageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid stage payload" },
        { status: 400 }
      );
    }

    const existing = await prisma.deal.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Deal not found" }, { status: 404 });
    }

    const newStage = parsed.data.stage;
    const stageChanged = newStage !== existing.stage;
    const stageMeta = STAGE_MAP[newStage as DealStageId];
    const isClosed = newStage === "WON" || newStage === "LOST";

    const updated = await prisma.deal.update({
      where: { id },
      data: {
        stage: newStage,
        probability: stageChanged
          ? stageMeta?.probability ?? existing.probability
          : existing.probability,
        position: parsed.data.position ?? existing.position,
        closedAt: stageChanged ? (isClosed ? new Date() : null) : existing.closedAt,
        lostReason:
          newStage === "LOST"
            ? parsed.data.lostReason ?? existing.lostReason
            : stageChanged
            ? null
            : existing.lostReason,
      },
      include: {
        company: { select: { id: true, name: true, industry: true } },
        contact: {
          select: { id: true, firstName: true, lastName: true, email: true, jobTitle: true },
        },
        _count: { select: { tasks: true, activities: true } },
      },
    });

    if (stageChanged) {
      const fromLabel = STAGE_MAP[existing.stage as DealStageId]?.label ?? existing.stage;
      const toLabel = stageMeta?.label ?? newStage;
      const detail =
        newStage === "LOST" && parsed.data.lostReason
          ? `Lost reason: ${parsed.data.lostReason}`
          : null;
      await prisma.activity.create({
        data: {
          type: "STAGE_CHANGE",
          title: `Moved deal from ${fromLabel} to ${toLabel}`,
          body: detail,
          author: updated.owner,
          dealId: updated.id,
          companyId: updated.companyId,
          contactId: updated.contactId,
        },
      });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/deals/[id]/stage error:", error);
    return NextResponse.json({ error: "Failed to move deal" }, { status: 500 });
  }
}
