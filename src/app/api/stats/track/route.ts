import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { journalId, submissionId, type, fileId } = body;

    if (!journalId || !type) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Basic anonymization or just ignore IP for now to avoid privacy issues in dev
    const ip = req.headers.get("x-forwarded-for") || "0.0.0.0";

    await prisma.usageStat.create({
      data: {
        journalId,
        submissionId: submissionId || null,
        fileId: fileId || null,
        type, // ABSTRACT_VIEW, FILE_DOWNLOAD
        ip: ip.split(",")[0], // Take first IP if multiple
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to track stat:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
