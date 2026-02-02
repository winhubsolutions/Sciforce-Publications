import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import fs from "fs";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user || !user.isSiteAdmin) {
      return new NextResponse("Unauthorized", { status: 401 });
    }
    const backup = await (prisma as any).databaseBackup.findUnique({
      where: { id },
    });

    if (!backup || !backup.storagePath) {
      return new NextResponse("Backup not found", { status: 404 });
    }

    if (!fs.existsSync(backup.storagePath)) {
      return new NextResponse("Backup file not found on disk", { status: 404 });
    }

    const fileBuffer = fs.readFileSync(backup.storagePath);
    
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Disposition": `attachment; filename="${backup.filename}"`,
        "Content-Type": "application/sql",
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    console.error("Download error:", message);
    return new NextResponse(message, { status: 500 });
  }
}
