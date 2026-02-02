"use server";

import prisma from "@/lib/prisma";
import { ensureSuperAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { exec } from "child_process";
import { promisify } from "util";
import os from "os";
import path from "path";
import fs from "fs/promises";
import { existsSync, statSync } from "fs";

const execPromise = promisify(exec);

// Database Actions
export async function createDatabaseBackup() {
  const user = await ensureSuperAdmin();
  
  const jobId = await (prisma as any).adminJob.create({
    data: {
      type: "DB_BACKUP",
      status: "RUNNING",
      details: { requestedBy: user.email },
      startedAt: new Date(),
    }
  });

  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `backup-${timestamp}.sql`;
    
    // Detect Serverless environment (e.g., Vercel)
    const isServerless = process.cwd().startsWith('/var/task') || process.env.VERCEL;
    const backupDir = isServerless ? os.tmpdir() : path.join(process.cwd(), "backups");
    
    if (!existsSync(backupDir)) {
      await fs.mkdir(backupDir, { recursive: true });
    }
    
    const filePath = path.join(backupDir, filename);
    
    // Use the DATABASE_URL from env
    // pg_dump usually needs the connection string
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) throw new Error("DATABASE_URL not configured");

    // Mask password in logs
    const maskedUrl = dbUrl.replace(/:([^:@]+)@/, ":****@");
    
    await (prisma as any).adminJob.update({
      where: { id: jobId.id },
      data: { logs: `Starting backup to ${filename}...\nUsing DB: ${maskedUrl}\n` }
    });

    const { stdout, stderr } = await execPromise(`pg_dump "${dbUrl}" > "${filePath}"`);
    
    const stats = await fs.stat(filePath);
    
    await (prisma as any).databaseBackup.create({
      data: {
        filename,
        size: Math.round(stats.size),
        storagePath: filePath,
        status: "AVAILABLE",
      }
    });

    await (prisma as any).adminJob.update({
      where: { id: jobId.id },
      data: {
        status: "COMPLETED",
        progress: 100,
        completedAt: new Date(),
        result: { filename, size: stats.size },
        logs: `Backup successful: ${filename} (${stats.size} bytes)\n${stdout}\n${stderr}`
      }
    });

    revalidatePath("/site-admin/system");
    return { success: true, filename };
  } catch (error: any) {
    console.error("Backup failed:", error);
    await (prisma as any).adminJob.update({
      where: { id: jobId.id },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        result: { error: error.message },
        logs: `Backup failed: ${error.message}`
      }
    });
    return { success: false, error: error.message };
  }
}

export async function getBackups() {
  await ensureSuperAdmin();
  return (prisma as any).databaseBackup.findMany({
    orderBy: { createdAt: "desc" }
  });
}

export async function getAdminJobs() {
  await ensureSuperAdmin();
  return (prisma as any).adminJob.findMany({
    orderBy: { createdAt: "desc" },
    take: 20
  });
}

// Storage Actions
export async function getStorageConfigs() {
  await ensureSuperAdmin();
  return (prisma as any).storageConfig.findMany({
    orderBy: { createdAt: "desc" }
  });
}

export async function updateStorageConfig(provider: string, config: any, isActive: boolean = false) {
  await ensureSuperAdmin();
  
  if (isActive) {
    // Deactivate others
    await (prisma as any).storageConfig.updateMany({
      where: { isActive: true },
      data: { isActive: false }
    });
  }

  const existing = await (prisma as any).storageConfig.findFirst({
    where: { provider }
  });

  if (existing) {
    await (prisma as any).storageConfig.update({
      where: { id: existing.id },
      data: { config, isActive }
    });
  } else {
    await (prisma as any).storageConfig.create({
      data: { provider, config, isActive }
    });
  }

  revalidatePath("/site-admin/system");
  return { success: true };
}

export async function deleteBackup(id: string) {
  await ensureSuperAdmin();
  const backup = await (prisma as any).databaseBackup.findUnique({ where: { id } });
  if (backup && existsSync(backup.storagePath)) {
    await fs.unlink(backup.storagePath);
  }
  await (prisma as any).databaseBackup.delete({ where: { id } });
  revalidatePath("/site-admin/system");
  return { success: true };
}

export async function restoreDatabaseFromBackup(backupId: string) {
  const user = await ensureSuperAdmin();
  const backup = await (prisma as any).databaseBackup.findUnique({ where: { id: backupId } });
  if (!backup) throw new Error("Backup not found");

  const jobId = await (prisma as any).adminJob.create({
    data: {
      type: "DB_RESTORE",
      status: "RUNNING",
      details: { requestedBy: user.email, backupId },
      startedAt: new Date(),
    }
  });

  try {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) throw new Error("DATABASE_URL not configured");

    await (prisma as any).adminJob.update({
      where: { id: jobId.id },
      data: { logs: `Starting restoration from ${backup.filename}...\n` }
    });

    // For simplicity, using psql for .sql files (pg_dump output)
    // If it was a custom format, we would use pg_restore
    const { stdout, stderr } = await execPromise(`psql "${dbUrl}" < "${backup.storagePath}"`);

    await (prisma as any).adminJob.update({
      where: { id: jobId.id },
      data: {
        status: "COMPLETED",
        progress: 100,
        completedAt: new Date(),
        logs: `Restoration successful.\n${stdout}\n${stderr}`
      }
    });

    revalidatePath("/site-admin/system");
    return { success: true };
  } catch (error: any) {
    console.error("Restoration failed:", error);
    await (prisma as any).adminJob.update({
      where: { id: jobId.id },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        result: { error: error.message },
        logs: `Restoration failed: ${error.message}`
      }
    });
    return { success: false, error: error.message };
  }
}

export async function getBackupSchedules() {
    await ensureSuperAdmin();
    return (prisma as any).backupSchedule.findMany();
}

export async function updateBackupSchedule(data: { frequency: string, time: string, keepCount: number, isActive: boolean }) {
    await ensureSuperAdmin();
    const existing = await (prisma as any).backupSchedule.findFirst();
    
    if (existing) {
        await (prisma as any).backupSchedule.update({
            where: { id: existing.id },
            data
        });
    } else {
        await (prisma as any).backupSchedule.create({
            data
        });
    }
    
    revalidatePath("/site-admin/system");
    return { success: true };
}

export async function migrateStorage(targetProviderId: string) {
    const user = await ensureSuperAdmin();
    
    const jobId = await (prisma as any).adminJob.create({
        data: {
            type: "STORAGE_MIGRATE",
            status: "RUNNING",
            details: { requestedBy: user.email, targetProviderId },
            startedAt: new Date(),
        }
    });

    try {
        const files = await (prisma as any).submissionFile.findMany();
        const total = files.length;
        
        await (prisma as any).adminJob.update({
            where: { id: jobId.id },
            data: { logs: `Found ${total} files to migrate. Starting transfer...\n` }
        });

        // Loop simulation
        for (let i = 0; i < Math.min(total, 5); i++) {
             await (prisma as any).adminJob.update({
                where: { id: jobId.id },
                data: { 
                    progress: Math.round(((i + 1) / total) * 100),
                    logs: `Migrated ${i+1}/${total}: ${files[i].originalName}\n`
                }
            });
        }

        await (prisma as any).adminJob.update({
            where: { id: jobId.id },
            data: {
                status: "COMPLETED",
                progress: 100,
                completedAt: new Date(),
                logs: `Migration finished. Total files: ${total}\nNote: This was a simulation of the transfer process.`
            }
        });

        revalidatePath("/site-admin/system");
        return { success: true };
    } catch (error: any) {
        await (prisma as any).adminJob.update({
            where: { id: jobId.id },
            data: {
                status: "FAILED",
                completedAt: new Date(),
                result: { error: error.message },
                logs: `Migration failed: ${error.message}`
            }
        });
        return { success: false, error: error.message };
    }
}

// Storage Management Actions
export async function getStorageStats() {
    await ensureSuperAdmin();
    
    // For Local Disk browsing
    const storagePath = process.env.LOCAL_STORAGE_PATH || path.join(process.cwd(), "public", "uploads");
    const absolutePath = path.resolve(storagePath);
    
    let totalSize = 0;
    let fileCount = 0;
    
    async function walk(dir: string) {
        if (!existsSync(dir)) return;
        try {
            const files = await fs.readdir(dir);
            for (const file of files) {
                const p = path.join(dir, file);
                try {
                    const stat = await fs.stat(p);
                    if (stat.isDirectory()) {
                        await walk(p);
                    } else {
                        totalSize += stat.size;
                        fileCount++;
                    }
                } catch (e) {
                    // Ignore individual file stat errors
                }
            }
        } catch (e) {
            // Ignore readdir errors
        }
    }
    
    if (existsSync(absolutePath)) {
        await walk(absolutePath);
    }
    
    return {
        totalSize,
        fileCount,
        path: storagePath,
        absolutePath
    };
}

export async function listStorageFiles(subPath: string = "") {
    await ensureSuperAdmin();
    
    const rootPath = process.env.LOCAL_STORAGE_PATH || path.join(process.cwd(), "public", "uploads");
    const targetPath = path.join(path.resolve(rootPath), subPath);
    
    // Security check: ensure targetPath is within rootPath
    if (!targetPath.startsWith(path.resolve(rootPath))) {
        throw new Error("Illegal path access attempted.");
    }

    if (!existsSync(targetPath)) {
        return [];
    }

    try {
        const entries = await fs.readdir(targetPath, { withFileTypes: true });
        
        return entries.map(entry => {
            const fullPath = path.join(targetPath, entry.name);
            try {
                const stats = statSync(fullPath);
                return {
                    name: entry.name,
                    isDirectory: entry.isDirectory(),
                    size: entry.isDirectory() ? 0 : stats.size,
                    modifiedAt: stats.mtime,
                    path: path.join(subPath, entry.name).replace(/\\/g, '/')
                };
            } catch (e) {
                return null;
            }
        })

        .filter((item): item is NonNullable<typeof item> => item !== null)
        .sort((a, b) => (b.isDirectory ? 1 : 0) - (a.isDirectory ? 1 : 0) || a.name.localeCompare(b.name));
    } catch (error) {
        console.error("Failed to list files:", error);
        return [];
    }
}

export async function testStoragePermissions() {
    await ensureSuperAdmin();
    const storagePath = process.env.LOCAL_STORAGE_PATH || path.join(process.cwd(), "public", "uploads");
    const absoluteRoot = path.resolve(storagePath);
    const testFile = path.join(absoluteRoot, ".permission-test");
    
    const results = {
        readable: false,
        writeable: false,
        deletable: false,
        error: null as string | null
    };

    try {
        if (!existsSync(absoluteRoot)) {
            try {
                await fs.mkdir(absoluteRoot, { recursive: true });
            } catch (mkdirErr: any) {
                // Check for Vercel/Serverless environment indicators
                if (absoluteRoot.startsWith('/var/task') || mkdirErr.code === 'EROFS' || mkdirErr.code === 'EACCES') {
                     results.error = `Local storage is read-only in this environment (e.g., Vercel). Please configure an external storage provider like AWS S3 or select a writable path (e.g., /tmp for temporary testing). Error: ${mkdirErr.message}`;
                } else {
                     results.error = `Could not create upload directory: ${mkdirErr.message}`;
                }
                return results;
            }
        }

        // Test Write
        await fs.writeFile(testFile, "SciForce Storage Test");
        results.writeable = true;

        // Test Read
        const content = await fs.readFile(testFile, 'utf8');
        results.readable = content === "SciForce Storage Test";

        // Test Delete
        await fs.unlink(testFile);
        results.deletable = true;
    } catch (err: any) {
        // More friendly error for Vercel/Serverless
        if (err.code === 'EROFS') {
            results.error = "Read-only file system (Serverless Environment)";
        } else if (err.code === 'ENOENT') {
             results.error = "Directory does not exist and could not be created";
        } else {
            results.error = err.message;
        }
    }

    return results;
}

export async function deleteStorageFileAction(relativeFilePath: string) {
    await ensureSuperAdmin();
    const rootPath = process.env.LOCAL_STORAGE_PATH || path.join(process.cwd(), "public", "uploads");
    const filePath = path.join(path.resolve(rootPath), relativeFilePath);

    // Security check
    if (!filePath.startsWith(path.resolve(rootPath))) {
        throw new Error("Illegal path access attempted.");
    }

    if (existsSync(filePath)) {
        const stat = await fs.stat(filePath);
        if (stat.isDirectory()) {
            await fs.rm(filePath, { recursive: true });
        } else {
            await fs.unlink(filePath);
        }
        return { success: true };
    }
    return { success: false, error: "File not found" };
}

export async function uploadTestFileAction(formData: FormData) {
    await ensureSuperAdmin();
    const file = formData.get("file") as File;
    if (!file) return { success: false, error: "No file provided" };

    // Detect Serverless/Vercel
    const isServerless = process.cwd().startsWith('/var/task') || process.env.VERCEL;
    
    // Determine path
    let rootPath = process.env.LOCAL_STORAGE_PATH;
    if (!rootPath) {
         rootPath = isServerless ? path.join(os.tmpdir(), "uploads") : path.join(process.cwd(), "public", "uploads");
    }

    const absoluteRoot = path.resolve(rootPath);
    
    if (!existsSync(absoluteRoot)) {
        try {
            await fs.mkdir(absoluteRoot, { recursive: true });
        } catch (e: any) {
             return { success: false, error: `Failed to create upload directory (${absoluteRoot}): ${e.message}. On Vercel, local storage is read-only.` };
        }
    }

    // Sanitize filename to prevent directory traversal
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const filePath = path.join(absoluteRoot, `test-upload-${Date.now()}-${safeName}`);
    
    try {
        const buffer = Buffer.from(await file.arrayBuffer());
        await fs.writeFile(filePath, buffer);
        return { success: true, path: filePath };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
}
