"use server";

import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { existsSync } from "fs";
import prisma from "@/lib/prisma"; // Ensure prisma is imported
import { FileStage, FileType } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { unlink } from "fs/promises";
import { revalidatePath } from "next/cache";
import { put, del } from "@vercel/blob";
import { uploadToS3, deleteFromS3, getKeyFromUrl, bucketName as s3BucketName } from "@/lib/s3";

export async function deleteSubmissionFile(fileId: string, submissionId: string) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");

  // 1. Get file record to find path
  const fileRecord = await prisma.submissionFile.findUnique({
    where: { id: fileId }
  });

  if (!fileRecord) throw new Error("File not found");

  // 2. Delete from DB
  await prisma.submissionFile.delete({
    where: { id: fileId }
  });

  // 3. Delete from Storage
  // Check if it's a Vercel Blob URL (starts with http/https) or local path
  if (fileRecord.path.includes("vercel-storage.com")) {
      try {
          await del(fileRecord.path);
      } catch (e) {
          console.error("Failed to delete file from Vercel Blob:", e);
      }
  } else if (fileRecord.path.includes("amazonaws.com")) {
      // S3 Deletion
      const key = getKeyFromUrl(fileRecord.path);
      if (key) {
          try {
              await deleteFromS3(key);
          } catch (e) {
               console.error("Failed to delete form S3:", e);
          }
      }
  } else if (fileRecord.path.startsWith("/uploads")) {
     // Local deletion
     const absolutePath = path.join(process.cwd(), "public", fileRecord.path);
     try {
       if (existsSync(absolutePath)) {
         await unlink(absolutePath);
       }
     } catch (e) {
       console.error("Failed to delete file from disk:", e);
     }
  }

  // 4. Audit Log
  await prisma.auditLog.create({
    data: {
      action: "FILE_DELETED",
      userId: user.id,
      submissionId: submissionId,
      details: `Deleted file: ${fileRecord.originalName} (${fileRecord.type})`
    }
  });

  revalidatePath(`/dashboard/editor/submission/${submissionId}`);
  return { success: true };
}

export async function reorderSubmissionFiles(submissionId: string, fileIds: string[]) {
    const user = await getCurrentUser();
    if (!user) throw new Error("Unauthorized");

    // Update orders in a transaction
    await prisma.$transaction(
        fileIds.map((id, index) => 
            prisma.submissionFile.update({
                where: { id },
                data: { order: index } as any // eslint-disable-line @typescript-eslint/no-explicit-any
            })
        )
    );

    revalidatePath(`/dashboard/editor/submission/${submissionId}`);
    return { success: true };
}


export async function updateSubmissionFileMetadata(fileId: string, submissionId: string, updates: { originalName?: string, type?: FileType }) {
    const user = await getCurrentUser();
    if (!user) throw new Error("Unauthorized");
  
    await prisma.submissionFile.update({
      where: { id: fileId },
      data: updates
    });
    
    // Log metadata update
    await prisma.auditLog.create({
      data: {
        action: "FILE_METADATA_UPDATED",
        userId: user.id,
        submissionId: submissionId,
        details: `Updated file ${fileId}: ${JSON.stringify(updates)}`
      }
    });
  
    revalidatePath(`/dashboard/editor/submission/${submissionId}`);
    return { success: true };
}

export async function getFileHistory(submissionId: string, filename: string) {
    const logs = await prisma.auditLog.findMany({
        where: {
            submissionId: submissionId,
            OR: [
                { details: { contains: filename } },
                { action: "FILE_UPLOADED" }, // Include generic uploads just in case
                { action: "FILE_METADATA_UPDATED" },
                { action: "FILE_DELETED" }
            ]
        },
        include: {
            user: true
        },
        orderBy: {
            createdAt: "desc"
        }
    });

    // Filter loosely on client side if needed, or return all relevant file logs
    return logs.map(log => ({
        date: log.createdAt,
        user: log.user?.fullName || "System",
        event: log.details || log.action
    }));
}

export async function uploadIssueGalley(formData: FormData) {
  const file = formData.get("file") as File;
  
  if (!file) {
    throw new Error("No file provided");
  }

  const timestamp = Date.now();
  const filename = `${timestamp}-${file.name.replace(/\s/g, "-")}`;
  let publicUrl = "";

  if (s3BucketName) {
       const key = `issues/${filename}`;
       publicUrl = await uploadToS3(file, key);
  } else if (process.env.BLOB_READ_WRITE_TOKEN) {
      // Use Vercel Blob
      const blob = await put(`issues/${filename}`, file, { access: 'public' });
      publicUrl = blob.url;
  } else {
      // Check for Vercel environment to prevent crash
      if (process.env.VERCEL || process.cwd().startsWith('/var/task')) {
           throw new Error("Storage Error: You are running on Vercel but have not configured AWS S3 or Vercel Blob. Local storage is read-only in this environment.");
      }

      // Local Fallback
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Create upload directory if it doesn't exist
      const uploadDir = path.join(process.cwd(), "public", "uploads", "issues");
      if (!existsSync(uploadDir)) {
        await mkdir(uploadDir, { recursive: true });
      }
      
      const filepath = path.join(uploadDir, filename);
      await writeFile(filepath, buffer);
      publicUrl = `/uploads/issues/${filename}`;
  }

  // Return the public URL
  return publicUrl;
}

export async function uploadSubmissionFile(formData: FormData) {
    const file = formData.get("file") as File;
    const submissionId = formData.get("submissionId") as string;
    const component = formData.get("component") as string; // MANUSCRIPT, etc.

    if (!file || !submissionId) {
      throw new Error("Missing file or submission ID");
    }
  
    const timestamp = Date.now();
    const filename = `${submissionId}-${component}-${timestamp}-${file.name.replace(/\s/g, "-")}`;
    let publicUrl = "";

    if (s3BucketName) {
        const key = `submissions/${submissionId}/${filename}`;
        publicUrl = await uploadToS3(file, key);
    } else if (process.env.BLOB_READ_WRITE_TOKEN) {
        // Use Vercel Blob
        const blob = await put(`submissions/${submissionId}/${filename}`, file, {
          access: 'public',
        });
        publicUrl = blob.url;
    } else {
        // Check for Vercel environment
        if (process.env.VERCEL || process.cwd().startsWith('/var/task')) {
             throw new Error("Storage Error: You are running on Vercel but have not configured AWS S3 or Vercel Blob. Local storage is read-only.");
        }

        // Local fallback
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
      
        // Create upload directory
        const uploadDir = path.join(process.cwd(), "public", "uploads", "submissions", submissionId);
        if (!existsSync(uploadDir)) {
          await mkdir(uploadDir, { recursive: true });
        }
      
        const filepath = path.join(uploadDir, filename);
        publicUrl = `/uploads/submissions/${submissionId}/${filename}`;
      
        // Write file
        await writeFile(filepath, buffer);
    }
  
    // Create DB Record
    // Map component to FileType
    let fileType: FileType = FileType.MANUSCRIPT;
    if (component === "SUPPLEMENTARY") fileType = FileType.SUPPLEMENTARY;
    else if (component === "APPENDIX") fileType = FileType.APPENDIX;

     const user = await getCurrentUser();

    await prisma.submissionFile.create({
        data: {
            submissionId,
            type: fileType,
            fileStage: FileStage.SUBMISSION, // Defaulting to SUBMISSION stage for now
            path: publicUrl,
            originalName: file.name,
            mimeType: file.type,
            revision: 1
        }
    });

    // Audit Log for Upload
    if (user) {
        await prisma.auditLog.create({
            data: {
                action: "FILE_UPLOADED",
                userId: user.id,
                submissionId: submissionId,
                details: `A file "${file.name}" was uploaded for submission ${submissionId} by ${user.fullName}.`
            }
        });
    }
  
    return { success: true, path: publicUrl };
  }

export async function uploadGalleyFile(formData: FormData) {
    const file = formData.get("file") as File;
    const submissionId = formData.get("submissionId") as string;
    const label = formData.get("label") as string || "PDF";

    if (!file || !submissionId) {
      throw new Error("Missing file or submission ID");
    }
  
    const timestamp = Date.now();
    const filename = `galley-${submissionId}-${timestamp}-${file.name.replace(/\s/g, "-")}`;
    let publicUrl = "";

    if (s3BucketName) {
        const key = `submissions/${submissionId}/galleys/${filename}`;
        publicUrl = await uploadToS3(file, key);
    } else if (process.env.BLOB_READ_WRITE_TOKEN) {
        const blob = await put(`submissions/${submissionId}/galleys/${filename}`, file, {
          access: 'public',
        });
        publicUrl = blob.url;
    } else {
        // Check for Vercel environment
        if (process.env.VERCEL || process.cwd().startsWith('/var/task')) {
             throw new Error("Storage Error: You are running on Vercel but have not configured AWS S3 or Vercel Blob.");
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        const uploadDir = path.join(process.cwd(), "public", "uploads", "submissions", submissionId, "galleys");
        if (!existsSync(uploadDir)) {
          await mkdir(uploadDir, { recursive: true });
        }
        const filepath = path.join(uploadDir, filename);
        publicUrl = `/uploads/submissions/${submissionId}/galleys/${filename}`;
        await writeFile(filepath, buffer);
    }
  
    const user = await getCurrentUser();

    const newFile = await prisma.submissionFile.create({
        data: {
            submissionId,
            type: FileType.MANUSCRIPT, // Galleys are technically manuscripts in the final stage
            fileStage: FileStage.GALLEY,
            path: publicUrl,
            originalName: label, // We use the label as the 'original name' for display in OJS
            mimeType: file.type,
            revision: 1
        }
    });

    if (user) {
        await prisma.auditLog.create({
            data: {
                action: "GALLEY_UPLOADED",
                userId: user.id,
                submissionId: submissionId,
                details: `Galley file "${file.name}" uploaded with label "${label}"`
            }
        });
    }
  
    revalidatePath(`/dashboard/editor/submission/${submissionId}`);
    return { success: true, file: newFile };
}

export async function uploadLibraryFile(formData: FormData) {
  const file = formData.get("file") as File;
  const journalId = formData.get("journalId") as string;

  if (!file || !journalId) {
    throw new Error("Missing file or journal ID");
  }

  const timestamp = Date.now();
  const filename = `${timestamp}-${file.name.replace(/\s/g, "-")}`;
  let publicUrl = "";

  if (s3BucketName) {
      const key = `library/${journalId}/${filename}`;
      publicUrl = await uploadToS3(file, key);
  } else if (process.env.BLOB_READ_WRITE_TOKEN) {
     const blob = await put(`library/${journalId}/${filename}`, file, { access: 'public' });
     publicUrl = blob.url;
  } else {
     // Check for Vercel environment
     if (process.env.VERCEL || process.cwd().startsWith('/var/task')) {
          throw new Error("Storage Error: Vercel environment detected without S3 or Blob storage configured.");
     }

     const bytes = await file.arrayBuffer();
     const buffer = Buffer.from(bytes);

     // Create upload directory
     const uploadDir = path.join(process.cwd(), "public", "uploads", "library", journalId);
     if (!existsSync(uploadDir)) {
       await mkdir(uploadDir, { recursive: true });
     }
     
     const filepath = path.join(uploadDir, filename);
     publicUrl = `/uploads/library/${journalId}/${filename}`;

     // Write file
     await writeFile(filepath, buffer);
  }

  return { success: true, path: publicUrl };
}

export async function uploadBrandingFile(formData: FormData) {
  const file = formData.get("file") as File;
  const journalId = formData.get("journalId") as string;
  const type = formData.get("type") as string; // logo, favicon, thumbnail, hero

  if (!file) {
    throw new Error("Missing file");
  }

  const folderName = journalId || "site-global"; // Use "site-global" for root site

  const timestamp = Date.now();
  const extension = file.name.split('.').pop();
  const filename = `${type}-${timestamp}.${extension}`;
  let publicUrl = "";

  if (s3BucketName) {
       const key = `branding/${folderName}/${filename}`;
       publicUrl = await uploadToS3(file, key);
  } else if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`branding/${folderName}/${filename}`, file, { access: 'public' });
      publicUrl = blob.url;
  } else {
      // Check for Vercel environment
      if (process.env.VERCEL || process.cwd().startsWith('/var/task')) {
           throw new Error("Storage Error: Local storage is read-only on Vercel. Configure AWS S3 or Vercel Blob.");
      }

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Create upload directory
      const uploadDir = path.join(process.cwd(), "public", "uploads", "branding", folderName);
      if (!existsSync(uploadDir)) {
        await mkdir(uploadDir, { recursive: true });
      }
      
      const filepath = path.join(uploadDir, filename);
      publicUrl = `/uploads/branding/${folderName}/${filename}`;

      // Write file
      await writeFile(filepath, buffer);
  }

  return { success: true, path: publicUrl };
}
