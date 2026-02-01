import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const models = Object.keys(prisma).filter(k => !k.startsWith("_") && !k.startsWith("$"));
  
  for (const model of models) {
    try {
      // @ts-expect-error - dynamic model access
      const records = await prisma[model].findMany({ take: 100 });
      if (records.length === 0) continue;
      
      for (const record of records) {
        for (const [key, value] of Object.entries(record)) {
          if (typeof value === "string" && (value.includes("/uploads") || value.includes(".pdf") || value.includes(".png") || value.includes(".jpg"))) {
            console.log(`Match in ${model}.${key}: ${value}`);
          }
        }
      }
    } catch {
      // Ignore errors
    }
  }
}

main().finally(() => prisma.$disconnect());
