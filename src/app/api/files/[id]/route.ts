import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import fs from "fs";
import path from "path";



export async function GET(
  req: NextRequest, 
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // 1. Fetch file record from DB
  const fileRecord = await prisma.submissionFile.findUnique({
    where: { id }
  });

  if (!fileRecord) {
    return new NextResponse("File not found", { status: 404 });
  }

  // 2. Handle remote files (Vercel Blob)
  if (fileRecord.path.startsWith("http")) {
      return NextResponse.redirect(fileRecord.path);
  }

  // 3. Handle local files
  const relativePath = fileRecord.path;
  // If path starts with /, it's usually /uploads/... which exists in public/uploads physically
  // but in our upload-actions we might have saved it as /uploads/... relative to public
  const absolutePath = path.join(process.cwd(), "public", relativePath);

  if (!fs.existsSync(absolutePath)) {
      console.error(`File not found on disk at: ${absolutePath}`);
      return new NextResponse("File content missing", { status: 404 });
  }

  // 4. Stream file
  const fileStream = fs.createReadStream(absolutePath);
  const mimeType = fileRecord.mimeType || "application/octet-stream";

  return new NextResponse(fileStream as unknown as ReadableStream, {
    headers: {
      "Content-Type": mimeType,
      "Content-Disposition": `inline; filename="${fileRecord.originalName || 'document.pdf'}"`,
      "Cache-Control": "public, max-age=31536000, immutable"
    }
  });
}
