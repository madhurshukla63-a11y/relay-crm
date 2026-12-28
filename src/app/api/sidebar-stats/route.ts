import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "date-fns";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const todayStart = startOfDay(new Date());
    const [openDeals, overdueTasks, contacts, companies, templates] =
      await Promise.all([
        prisma.deal.count({ where: { stage: { notIn: ["WON", "LOST"] } } }),
        prisma.task.count({
          where: { status: "OPEN", dueDate: { lt: todayStart } },
        }),
        prisma.contact.count(),
        prisma.company.count(),
        prisma.emailTemplate.count(),
      ]);

    return NextResponse.json({
      openDeals,
      overdueTasks,
      contacts,
      companies,
      templates,
    });
  } catch (error) {
    console.error("Sidebar stats error:", error);
    return NextResponse.json(
      { openDeals: 0, overdueTasks: 0, contacts: 0, companies: 0, templates: 0 }
    );
  }
}
