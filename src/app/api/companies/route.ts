import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { companySchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const search = (req.nextUrl.searchParams.get("search") ?? "").trim();
    const industry = (req.nextUrl.searchParams.get("industry") ?? "").trim();
    const size = (req.nextUrl.searchParams.get("size") ?? "").trim();

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { domain: { contains: search, mode: "insensitive" } },
        { industry: { contains: search, mode: "insensitive" } },
      ];
    }
    if (industry) where.industry = industry;
    if (size) where.size = size;

    const companies = await prisma.company.findMany({
      where,
      include: {
        _count: { select: { contacts: true, deals: true, tasks: true, activities: true } },
        deals: { select: { value: true, stage: true } },
      },
      orderBy: { name: "asc" },
    });

    const formatted = companies.map(({ deals, ...rest }) => ({
      ...rest,
      pipelineValue: deals
        .filter((d) => d.stage !== "WON" && d.stage !== "LOST")
        .reduce((sum, d) => sum + d.value, 0),
      wonValue: deals
        .filter((d) => d.stage === "WON")
        .reduce((sum, d) => sum + d.value, 0),
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("GET /api/companies error:", error);
    return NextResponse.json({ error: "Failed to fetch companies" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = companySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid company data" },
        { status: 400 }
      );
    }

    const company = await prisma.company.create({
      data: parsed.data,
      include: {
        _count: { select: { contacts: true, deals: true, tasks: true, activities: true } },
      },
    });

    return NextResponse.json({ ...company, pipelineValue: 0, wonValue: 0 }, { status: 201 });
  } catch (error) {
    console.error("POST /api/companies error:", error);
    return NextResponse.json({ error: "Failed to create company" }, { status: 500 });
  }
}
