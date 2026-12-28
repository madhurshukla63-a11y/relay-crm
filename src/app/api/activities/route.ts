import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { activitySchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const dealId = (req.nextUrl.searchParams.get("dealId") ?? "").trim();
    const contactId = (req.nextUrl.searchParams.get("contactId") ?? "").trim();
    const companyId = (req.nextUrl.searchParams.get("companyId") ?? "").trim();
    const type = (req.nextUrl.searchParams.get("type") ?? "").trim();
    const author = (req.nextUrl.searchParams.get("author") ?? "").trim();
    const search = (req.nextUrl.searchParams.get("search") ?? "").trim();
    const limit = Math.min(Number(req.nextUrl.searchParams.get("limit") ?? 80), 200);

    const where: Record<string, unknown> = {};
    if (dealId) where.dealId = dealId;
    if (contactId) where.contactId = contactId;
    if (companyId) where.companyId = companyId;
    if (type) where.type = type;
    if (author) where.author = author;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { body: { contains: search, mode: "insensitive" } },
        { author: { contains: search, mode: "insensitive" } },
        { deal: { title: { contains: search, mode: "insensitive" } } },
        { company: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    const activities = await prisma.activity.findMany({
      where,
      include: {
        company: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
        deal: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return NextResponse.json(activities);
  } catch (error) {
    console.error("GET /api/activities error:", error);
    return NextResponse.json({ error: "Failed to fetch activities" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = activitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid activity data" },
        { status: 400 }
      );
    }

    const activity = await prisma.activity.create({
      data: {
        type: parsed.data.type,
        title: parsed.data.title,
        body: parsed.data.body,
        author: parsed.data.author,
        companyId: parsed.data.companyId ?? null,
        contactId: parsed.data.contactId ?? null,
        dealId: parsed.data.dealId ?? null,
      },
      include: {
        company: { select: { id: true, name: true } },
        contact: { select: { id: true, firstName: true, lastName: true } },
        deal: { select: { id: true, title: true } },
      },
    });

    return NextResponse.json(activity, { status: 201 });
  } catch (error) {
    console.error("POST /api/activities error:", error);
    return NextResponse.json({ error: "Failed to create activity" }, { status: 500 });
  }
}
