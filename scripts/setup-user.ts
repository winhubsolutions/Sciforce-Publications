import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function checkAndCreateUser() {
  try {
    console.log("Checking for admin user...");
    
    const email = "admin@platform.com";
    let user = await prisma.user.findUnique({
      where: { email }
    });

    if (user) {
      console.log("✅ User exists:", email);
      console.log("User ID:", user.id);
      console.log("Full Name:", user.fullName);
      
      // Update password to ensure it's correct
      const passwordHash = await bcrypt.hash("password123", 10);
      await prisma.user.update({
        where: { email },
        data: { passwordHash }
      });
      console.log("✅ Password updated to: password123");
    } else {
      console.log("❌ User not found. Creating...");
      
      const passwordHash = await bcrypt.hash("password123", 10);
      user = await prisma.user.create({
        data: {
          email,
          fullName: "Platform Admin",
          passwordHash,
          affiliation: "Sciforce Platform",
          country: "US"
        }
      });
      console.log("✅ User created:", email);
      console.log("User ID:", user.id);
    }

    // Check for journal
    const journal = await prisma.journal.findFirst();
    if (journal) {
      console.log("✅ Journal exists:", journal.name);
      
      // Ensure admin role exists
      const role = await prisma.userJournalRole.upsert({
        where: {
          userId_journalId_role: {
            userId: user.id,
            journalId: journal.id,
            role: "ADMIN"
          }
        },
        update: {},
        create: {
          userId: user.id,
          journalId: journal.id,
          role: "ADMIN"
        }
      });
      console.log("✅ Admin role assigned");
    }

    console.log("\n🎉 Setup complete!");
    console.log("\nLogin credentials:");
    console.log("Email: admin@platform.com");
    console.log("Password: password123");
    
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAndCreateUser();
