import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function csvCell(v: unknown): string {
  const s = v == null ? "" : String(v);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  return [
    headers.map(csvCell).join(","),
    ...rows.map((r) => r.map(csvCell).join(",")),
  ].join("\r\n");
}

export async function GET(req: NextRequest) {
  try {
    const entity = (req.nextUrl.searchParams.get("entity") ?? "deals").toLowerCase();

    let csv = "";
    let filename = `relay-crm-${entity}.csv`;

    if (entity === "deals") {
      const deals = await prisma.deal.findMany({
        include: {
          company: { select: { name: true } },
          contact: { select: { firstName: true, lastName: true, email: true } },
        },
        orderBy: { value: "desc" },
      });
      csv = toCsv(
        [
          "Title",
          "Value",
          "Stage",
          "Probability",
          "Priority",
          "Owner",
          "Company",
          "Contact",
          "Expected Close",
          "Next Step",
          "Tags",
          "Lost Reason",
        ],
        deals.map((d) => [
          d.title,
          d.value,
          d.stage,
          d.probability,
          d.priority,
          d.owner,
          d.company?.name ?? "",
          d.contact ? `${d.contact.firstName} ${d.contact.lastName}` : "",
          d.expectedCloseDate ? d.expectedCloseDate.toISOString().slice(0, 10) : "",
          d.nextStep ?? "",
          d.tags ?? "",
          d.lostReason ?? "",
        ])
      );
      filename = "relay-crm-deals.csv";
    } else if (entity === "contacts") {
      const contacts = await prisma.contact.findMany({
        include: { company: { select: { name: true } } },
        orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
      });
      csv = toCsv(
        [
          "First Name",
          "Last Name",
          "Email",
          "Phone",
          "Job Title",
          "Company",
          "Location",
          "Status",
          "Source",
          "Tags",
        ],
        contacts.map((c) => [
          c.firstName,
          c.lastName,
          c.email ?? "",
          c.phone ?? "",
          c.jobTitle ?? "",
          c.company?.name ?? "",
          c.location ?? "",
          c.status,
          c.source,
          c.tags ?? "",
        ])
      );
      filename = "relay-crm-contacts.csv";
    } else if (entity === "companies") {
      const companies = await prisma.company.findMany({
        include: { deals: { select: { value: true, stage: true } }, _count: { select: { contacts: true } } },
        orderBy: { name: "asc" },
      });
      csv = toCsv(
        [
          "Name",
          "Domain",
          "Industry",
          "Size",
          "Annual Revenue",
          "Phone",
          "Address",
          "Contacts",
          "Open Pipeline",
          "Won Revenue",
        ],
        companies.map((c) => [
          c.name,
          c.domain ?? "",
          c.industry ?? "",
          c.size ?? "",
          c.annualRevenue ?? "",
          c.phone ?? "",
          c.address ?? "",
          c._count.contacts,
          c.deals.filter((d) => d.stage !== "WON" && d.stage !== "LOST").reduce((s, d) => s + d.value, 0),
          c.deals.filter((d) => d.stage === "WON").reduce((s, d) => s + d.value, 0),
        ])
      );
      filename = "relay-crm-companies.csv";
    } else {
      return NextResponse.json({ error: "Unsupported entity" }, { status: 400 });
    }

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("CSV export error:", error);
    return NextResponse.json({ error: "Failed to export CSV" }, { status: 500 });
  }
}
