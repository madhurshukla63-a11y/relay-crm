import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const importRowSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  email: z.string().trim().optional().nullable(),
  phone: z.string().trim().optional().nullable(),
  jobTitle: z.string().trim().optional().nullable(),
  companyName: z.string().trim().optional().nullable(),
  status: z.enum(["LEAD", "ACTIVE", "CUSTOMER", "INACTIVE"]).optional(),
  source: z.enum(["INBOUND", "OUTBOUND", "REFERRAL", "EVENT", "PARTNER"]).optional(),
  location: z.string().trim().optional().nullable(),
  tags: z.string().trim().optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rows = z.array(importRowSchema).safeParse(body?.rows);
    if (!rows.success) {
      return NextResponse.json(
        { error: "Invalid import rows format" },
        { status: 400 }
      );
    }

    let created = 0;
    let skipped = 0;
    const companyCache = new Map<string, string>();
    const existingCompanies = await prisma.company.findMany({
      select: { id: true, name: true },
    });
    for (const c of existingCompanies) {
      companyCache.set(c.name.toLowerCase(), c.id);
    }

    for (const row of rows.data) {
      const email = row.email && row.email.includes("@") ? row.email.toLowerCase() : null;
      if (email) {
        const exists = await prisma.contact.findUnique({ where: { email } });
        if (exists) {
          skipped += 1;
          continue;
        }
      }

      let companyId: string | null = null;
      if (row.companyName) {
        const key = row.companyName.toLowerCase();
        if (companyCache.has(key)) {
          companyId = companyCache.get(key)!;
        } else {
          const newComp = await prisma.company.create({
            data: { name: row.companyName },
          });
          companyCache.set(key, newComp.id);
          companyId = newComp.id;
        }
      }

      await prisma.contact.create({
        data: {
          firstName: row.firstName,
          lastName: row.lastName,
          email,
          phone: row.phone || null,
          jobTitle: row.jobTitle || null,
          location: row.location || null,
          tags: row.tags || null,
          status: row.status ?? "LEAD",
          source: row.source ?? "INBOUND",
          companyId,
        },
      });
      created += 1;
    }

    return NextResponse.json({ created, skipped });
  } catch (error) {
    console.error("Contacts import error:", error);
    return NextResponse.json({ error: "Failed to import contacts" }, { status: 500 });
  }
}
