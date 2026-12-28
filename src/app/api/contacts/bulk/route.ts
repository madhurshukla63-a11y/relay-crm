import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const bulkSchema = z.object({
  ids: z.array(z.string()).min(1),
  action: z.enum(["delete", "status"]),
  status: z.enum(["LEAD", "ACTIVE", "CUSTOMER", "INACTIVE"]).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = bulkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid bulk request" }, { status: 400 });
    }

    if (parsed.data.action === "delete") {
      const res = await prisma.contact.deleteMany({
        where: { id: { in: parsed.data.ids } },
      });
      return NextResponse.json({ count: res.count });
    }

    if (parsed.data.action === "status" && parsed.data.status) {
      const res = await prisma.contact.updateMany({
        where: { id: { in: parsed.data.ids } },
        data: { status: parsed.data.status },
      });
      return NextResponse.json({ count: res.count });
    }

    return NextResponse.json({ error: "Missing status value" }, { status: 400 });
  } catch (error) {
    console.error("Bulk contacts error:", error);
    return NextResponse.json({ error: "Bulk action failed" }, { status: 500 });
  }
}
