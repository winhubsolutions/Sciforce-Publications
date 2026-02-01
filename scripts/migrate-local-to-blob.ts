import { PrismaClient } from "@prisma/client";
import { put } from "@vercel/blob";
import fs from "fs/promises";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

async function migrateFile(localPath: string, blobPrefix: string): Promise<string | null> {
  if (!localPath || localPath.startsWith("http") || localPath.startsWith("blob:")) {
    return null;
  }

  // Handle local paths starting with /
  const relativePath = localPath.startsWith("/") ? localPath : `/${localPath}`;
  const absolutePath = path.join(process.cwd(), "public", relativePath);

  try {
    const fileExists = await fs.access(absolutePath).then(() => true).catch(() => false);
    if (!fileExists) {
      console.warn(`File not found: ${absolutePath}`);
      return null;
    }

    const fileBuffer = await fs.readFile(absolutePath);
    const fileName = path.basename(localPath);
    
    console.log(`Uploading ${fileName} to Vercel Blob...`);
    const blob = await put(`${blobPrefix}/${fileName}`, fileBuffer, {
      access: "public",
      addRandomSuffix: true,
    });

    console.log(`Migrated: ${localPath} -> ${blob.url}`);
    return blob.url;
  } catch (error) {
    console.error(`Failed to migrate ${localPath}:`, error);
    return null;
  }
}

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.error("BLOB_READ_WRITE_TOKEN is not set in .env");
    process.exit(1);
  }

  console.log("Starting migration of local files to Vercel Blob...");

  // 1. Journal assets
  console.log("\n--- Migrating Journal assets ---");
  const journals = await prisma.journal.findMany();
  for (const journal of journals) {
    const updates: any = {};
    if (journal.logoUrl) {
      const newUrl = await migrateFile(journal.logoUrl, `branding/${journal.id}`);
      if (newUrl) updates.logoUrl = newUrl;
    }
    if (journal.faviconUrl) {
      const newUrl = await migrateFile(journal.faviconUrl, `branding/${journal.id}`);
      if (newUrl) updates.faviconUrl = newUrl;
    }
    if (journal.heroBackgroundUrl) {
      const newUrl = await migrateFile(journal.heroBackgroundUrl, `branding/${journal.id}`);
      if (newUrl) updates.heroBackgroundUrl = newUrl;
    }
    if (journal.thumbnailUrl) {
      const newUrl = await migrateFile(journal.thumbnailUrl, `branding/${journal.id}`);
      if (newUrl) updates.thumbnailUrl = newUrl;
    }

    if (Object.keys(updates).length > 0) {
      await prisma.journal.update({ where: { id: journal.id }, data: updates });
    }
  }

  // 2. Submission Files
  console.log("\n--- Migrating Submission files ---");
  const subFiles = await prisma.submissionFile.findMany({
    where: { path: { startsWith: "/uploads" } }
  });
  for (const file of subFiles) {
    const newUrl = await migrateFile(file.path, `submissions/${file.submissionId}`);
    if (newUrl) {
      await prisma.submissionFile.update({ where: { id: file.id }, data: { path: newUrl } });
    }
  }

  // 3. Issue Galleys
  console.log("\n--- Migrating Issue Galleys ---");
  const galleys = await prisma.issueGalley.findMany({
    where: { fileUrl: { startsWith: "/uploads" } }
  });
  for (const galley of galleys) {
    const newUrl = await migrateFile(galley.fileUrl, `issues/${galley.issueId}`);
    if (newUrl) {
      await prisma.issueGalley.update({ where: { id: galley.id }, data: { fileUrl: newUrl } });
    }
  }

  // 4. Library Files
  console.log("\n--- Migrating Library files ---");
  const libFiles = await prisma.libraryFile.findMany({
    where: { fileUrl: { startsWith: "/uploads" } }
  });
  for (const file of libFiles) {
    const newUrl = await migrateFile(file.fileUrl, `library/${file.journalId}`);
    if (newUrl) {
      await prisma.libraryFile.update({ where: { id: file.id }, data: { fileUrl: newUrl } });
    }
  }

  // 5. Static Page header images
  console.log("\n--- Migrating Static Page images ---");
  const pages = await prisma.staticPage.findMany({
    where: { headerImage: { startsWith: "/uploads" } }
  });
  for (const page of pages) {
    const newUrl = await migrateFile(page.headerImage!, `pages/${page.id}`);
    if (newUrl) {
      await prisma.staticPage.update({ where: { id: page.id }, data: { headerImage: newUrl } });
    }
  }

  // 6. Issue Cover Images
  console.log("\n--- Migrating Issue Cover images ---");
  const issues = await prisma.issue.findMany({
    where: { coverImage: { startsWith: "/uploads" } }
  });
  for (const issue of issues) {
    const newUrl = await migrateFile(issue.coverImage!, `issues/${issue.id}/covers`);
    if (newUrl) {
      await prisma.issue.update({ where: { id: issue.id }, data: { coverImage: newUrl } });
    }
  }

  // 7. Category images
  console.log("\n--- Migrating Category images ---");
  const categories = await prisma.category.findMany({
    where: { image: { startsWith: "/uploads" } }
  });
  for (const cat of categories) {
    const newUrl = await migrateFile(cat.image!, `categories/${cat.id}`);
    if (newUrl) {
      await prisma.category.update({ where: { id: cat.id }, data: { image: newUrl } });
    }
  }

  // 8. Submission cover images
  console.log("\n--- Migrating Submission cover images ---");
  const submissions = await prisma.submission.findMany({
    where: { coverImage: { startsWith: "/uploads" } }
  });
  for (const sub of submissions) {
    const newUrl = await migrateFile(sub.coverImage!, `submissions/${sub.id}/covers`);
    if (newUrl) {
      await prisma.submission.update({ where: { id: sub.id }, data: { coverImage: newUrl } });
    }
  }

  // 9. Discussion Message attachments
  console.log("\n--- Migrating Discussion Message attachments ---");
  const messages = await prisma.discussionMessage.findMany({
    where: { attachments: { isEmpty: false } }
  });
  for (const msg of messages) {
    const newAttachments: string[] = [];
    let changed = false;
    for (const att of msg.attachments) {
      const newUrl = await migrateFile(att, `discussions/${msg.discussionId}/messages/${msg.id}`);
      if (newUrl) {
        newAttachments.push(newUrl);
        changed = true;
      } else {
        newAttachments.push(att);
      }
    }
    if (changed) {
      await prisma.discussionMessage.update({ where: { id: msg.id }, data: { attachments: newAttachments } });
    }
  }

  console.log("\nMigration completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
