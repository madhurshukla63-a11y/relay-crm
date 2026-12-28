import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { taskUpdateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = taskUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid task data" },
        { status: 400 }
      );
    }

    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const data: Record<string, unknown> = { ...parsed.data };
    if ("dueDate" in parsed.data) {
      data.dueDate = parsed.data.dueDate ? new Date(parsed.data.dueDate) : null;
    }

    const becomingCompleted =
      parsed.data.status === "COMPLETED" && existing.status !== "COMPLETED";
    if (becomingCompleted) {
      data.completedAt = new Date();
    } else if (parsed.data.status === "OPEN") {
      data.completedAt = null;
    }

    const updated = await prisma.task.update({
      where: { id },
      data,
      include: {
        company: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
        deal: { select: { id: true, title: true, stage: true } },
      },
    });

    if (becomingCompleted && (updated.dealId || updated.contactId || updated.companyId)) {
      await prisma.activity.create({
        data: {
          type: "TASK_COMPLETED",
          title: `Completed: ${updated.title}`,
          body: updated.description,
          author: updated.owner,
          dealId: updated.dealId,
          contactId: updated.contactId,
          companyId: updated.companyId,
        },
      });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/tasks/[id] error:", error);
    return NextResponse.json({ error: "Failed to update task" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.task.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/tasks/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete task" }, { status: 500 });
  }
}
