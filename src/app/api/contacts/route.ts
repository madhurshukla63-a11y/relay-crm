import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/validators";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const search = (req.nextUrl.searchParams.get("search") ?? "").trim();
    const status = (req.nextUrl.searchParams.get("status") ?? "").trim();
    const source = (req.nextUrl.searchParams.get("source") ?? "").trim();
    const companyId = (req.nextUrl.searchParams.get("companyId") ?? "").trim();

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { jobTitle: { contains: search, mode: "insensitive" } },
        { company: { name: { contains: search, mode: "insensitive" } } },
      ];
    }
    if (status) where.status = status;
    if (source) where.source = source;
    if (companyId) where.companyId = companyId;

    const contacts = await prisma.contact.findMany({
      where,
      include: {
        company: { select: { id: true, name: true, domain: true } },
        _count: { select: { deals: true, tasks: true, activities: true } },
      },
      orderBy: [{ updatedAt: "desc" }],
    });

    return NextResponse.json(contacts);
  } catch (error) {
    console.error("GET /api/contacts error:", error);
    return NextResponse.json({ error: "Failed to fetch contacts" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid contact data" },
        { status: 400 }
      );
    }

    const contact = await prisma.contact.create({
      data: parsed.data,
      include: {
        company: { select: { id: true, name: true, domain: true } },
        _count: { select: { deals: true, tasks: true, activities: true } },
      },
    });

    return NextResponse.json(contact, { status: 201 });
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
    console.error("POST /api/contacts error:", error);
    return NextResponse.json({ error: "Failed to create contact" }, { status: 500 });
  }
}
