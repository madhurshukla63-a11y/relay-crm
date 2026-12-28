import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { companyUpdateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        contacts: { orderBy: [{ lastName: "asc" }, { firstName: "asc" }] },
        deals: {
          include: {
            contact: { select: { id: true, firstName: true, lastName: true } },
          },
          orderBy: { value: "desc" },
        },
        tasks: {
          include: {
            deal: { select: { id: true, title: true } },
            contact: { select: { id: true, firstName: true, lastName: true } },
          },
          orderBy: [{ status: "asc" }, { dueDate: "asc" }],
        },
        activities: {
          include: {
            deal: { select: { id: true, title: true } },
            contact: { select: { id: true, firstName: true, lastName: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    return NextResponse.json(company);
  } catch (error) {
    console.error("GET /api/companies/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch company" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = companyUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid company data" },
        { status: 400 }
      );
    }

    const updated = await prisma.company.update({
      where: { id },
      data: parsed.data,
      include: {
        _count: { select: { contacts: true, deals: true, tasks: true, activities: true } },
      },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/companies/[id] error:", error);
    return NextResponse.json({ error: "Failed to update company" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.company.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/companies/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete company" }, { status: 500 });
  }
}
