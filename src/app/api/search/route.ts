import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
    if (!q) {
      const [deals, contacts, companies] = await Promise.all([
        prisma.deal.findMany({
          take: 4,
          orderBy: { updatedAt: "desc" },
          include: { company: { select: { name: true } } },
        }),
        prisma.contact.findMany({
          take: 4,
          orderBy: { updatedAt: "desc" },
          include: { company: { select: { name: true } } },
        }),
        prisma.company.findMany({ take: 4, orderBy: { updatedAt: "desc" } }),
      ]);
      return NextResponse.json({ deals, contacts, companies, tasks: [] });
    }

    const [deals, contacts, companies, tasks] = await Promise.all([
      prisma.deal.findMany({
        where: {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { owner: { contains: q, mode: "insensitive" } },
          ],
        },
        include: { company: { select: { name: true } } },
        take: 6,
      }),
      prisma.contact.findMany({
        where: {
          OR: [
            { firstName: { contains: q, mode: "insensitive" } },
            { lastName: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { jobTitle: { contains: q, mode: "insensitive" } },
          ],
        },
        include: { company: { select: { name: true } } },
        take: 6,
      }),
      prisma.company.findMany({
        where: {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { domain: { contains: q, mode: "insensitive" } },
            { industry: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 6,
      }),
      prisma.task.findMany({
        where: {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 5,
      }),
    ]);

    return NextResponse.json({ deals, contacts, companies, tasks });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
