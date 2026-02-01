
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Site Settings...");

  const settings = [
    { key: "siteTitle", value: "SciForce Publications", type: "string" },
    { key: "siteDescription", value: "A leading platform for scientific research and open access journals.", type: "string" },
    { key: "primaryColor", value: "#007ab2", type: "string" },
    { key: "supportEmail", value: "support@sciforce.org", type: "string" },
    { key: "footerContent", value: "© 2026 SciForce Publications. All Rights Reserved.", type: "string" },
    { key: "heroTitle", value: "Welcome to SciForce", type: "string" },
    { key: "heroDescription", value: "Discover the latest in biomedical and scientific research.", type: "string" },
    { key: "showHeroSection", value: "true", type: "boolean" },
    { key: "footerLinks", value: JSON.stringify([
      { label: "Privacy Policy", url: "/privacy" },
      { label: "Terms of Service", url: "/terms" },
      { label: "Contact Us", url: "/contact" }
    ]), type: "json" },
    { key: "navigationItems", value: JSON.stringify([
      { label: "Home", url: "/" },
      { label: "Journals", url: "/#journals" },
      { label: "About", url: "/about" },
    ]), type: "json" }
  ];

  for (const setting of settings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting
    });
  }

  console.log("✅ Site Settings seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
