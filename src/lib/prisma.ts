import { PrismaClient } from "@/generated/prisma/client";

// use prisma client if exists else create new one
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// stock when server up
// create client when empty
// else find client who already exists
export const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
