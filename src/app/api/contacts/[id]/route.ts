import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactUpdateSchema } from "@/lib/validators";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const contact = await prisma.contact.findUnique({
      where: { id },
      include: {
        company: true,
        deals: {
          include: { company: { select: { id: true, name: true } } },
          orderBy: { value: "desc" },
        },
        tasks: {
          include: { deal: { select: { id: true, title: true } } },
          orderBy: [{ status: "asc" }, { dueDate: "asc" }],
        },
        activities: {
          include: {
            deal: { select: { id: true, title: true } },
            company: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!contact) {
      return NextResponse.json({ error: "Contact not found" }, { status: 404 });
    }
    return NextResponse.json(contact);
  } catch (error) {
    console.error("GET /api/contacts/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch contact" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = contactUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid contact data" },
        { status: 400 }
      );
    }

    const updated = await prisma.contact.update({
      where: { id },
      data: parsed.data,
      include: {
        company: { select: { id: true, name: true, domain: true } },
        _count: { select: { deals: true, tasks: true, activities: true } },
      },
    });
    return NextResponse.json(updated);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A contact with that email already exists" },
        { status: 409 }
      );
    }
    console.error("PATCH /api/contacts/[id] error:", error);
    return NextResponse.json({ error: "Failed to update contact" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.contact.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/contacts/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete contact" }, { status: 500 });
  }
}
