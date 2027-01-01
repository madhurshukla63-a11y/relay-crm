import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { taskSchema } from "@/lib/validators";
import { endOfDay, startOfDay } from "date-fns";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const view = (req.nextUrl.searchParams.get("view") ?? "open").trim();
    const type = (req.nextUrl.searchParams.get("type") ?? "").trim();
    const priority = (req.nextUrl.searchParams.get("priority") ?? "").trim();
    const owner = (req.nextUrl.searchParams.get("owner") ?? "").trim();
    const search = (req.nextUrl.searchParams.get("search") ?? "").trim();

    const where: Record<string, unknown> = {};
    const now = new Date();
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);

    if (view === "open") {
      where.status = "OPEN";
    } else if (view === "completed") {
      where.status = "COMPLETED";
    } else if (view === "all") {
      // no status filter — return all tasks for calendar view
    } else if (view === "overdue") {
      where.status = "OPEN";
      where.dueDate = { lt: todayStart };
    } else if (view === "today") {
      where.status = "OPEN";
      where.dueDate = { gte: todayStart, lte: todayEnd };
    } else if (view === "upcoming") {
      where.status = "OPEN";
      where.dueDate = { gt: todayEnd };
    }

    if (type) where.type = type;
    if (priority) where.priority = priority;
    if (owner) where.owner = owner;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { deal: { title: { contains: search, mode: "insensitive" } } },
        { company: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    const tasks = await prisma.task.findMany({
      where,
      include: {
        company: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
        deal: { select: { id: true, title: true, stage: true } },
      },
      orderBy:
        view === "completed"
          ? [{ completedAt: "desc" }, { updatedAt: "desc" }]
          : [{ dueDate: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error("GET /api/tasks error:", error);
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = taskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid task data" },
        { status: 400 }
      );
    }

    const task = await prisma.task.create({
      data: {
        title: parsed.data.title,
        description: parsed.data.description,
        type: parsed.data.type,
        priority: parsed.data.priority,
        status: parsed.data.status,
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
        completedAt: parsed.data.status === "COMPLETED" ? new Date() : null,
        owner: parsed.data.owner,
        companyId: parsed.data.companyId ?? null,
        contactId: parsed.data.contactId ?? null,
        dealId: parsed.data.dealId ?? null,
      },
      include: {
        company: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
        deal: { select: { id: true, title: true, stage: true } },
      },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error("POST /api/tasks error:", error);
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 });
  }
}
