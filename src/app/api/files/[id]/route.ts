import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import fs from "fs";
import path from "path";

// Mime type mapping (simple version)
const getMimeType = (filename: string) => {
  const ext = filename.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'pdf': return 'application/pdf';
    case 'png': return 'image/png';
    case 'jpg': case 'jpeg': return 'image/jpeg';
    case 'doc': case 'docx': return 'application/msword'; // Simplified
    default: return 'application/octet-stream';
  }
};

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

  // 2. Locate file on disk
  // Assuming uploads are stored in 'public/uploads' or just 'uploads' relative to root.
  // In a real app we'd use process.cwd() or an env var.
  // Previous steps might have established an upload dir. Let's assume 'uploads' in project root.
  const filePath = path.join(process.cwd(), "uploads", fileRecord.path.split('/').pop() || ""); 

  // Check if file exists
  if (!fs.existsSync(filePath)) {
     // Fallback: Check if path stored in DB is actually a relative path we can use directly if we failed simplistic join
     // For this MVP let's imply standard Next.js public folder serving if it's there, but we likely saved it outside.
     return new NextResponse("File content missing", { status: 404 });
  }

  // 3. Stream file
  const fileBuffer = fs.readFileSync(filePath);
  const mimeType = getMimeType(fileRecord.path);

  return new NextResponse(fileBuffer, {
    headers: {
      "Content-Type": mimeType,
      "Content-Disposition": `inline; filename="${fileRecord.originalName || 'document.pdf'}"`
    }
  });
}
