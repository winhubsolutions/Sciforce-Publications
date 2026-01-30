import { PrismaClient } from "@prisma/client";

const prismaClientSingleton = () => {
  console.log("Prisma initializing with URL:", process.env.DATABASE_URL?.replace(/:[^:@]+@/, ":****@"));
  return new PrismaClient({
    log: ["query", "error", "warn"],
  });
};

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prisma ?? prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma;
