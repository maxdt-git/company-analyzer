import type { CompanyData } from "@/server/company";
import { prisma } from "@/lib/prisma";

export async function saveCompany(data: CompanyData) {
  const { officers, ...companyFields } = data;

  return prisma.company.upsert({
    where: { siren: data.siren },
    update: {
      ...companyFields,
      officers: {
        deleteMany: {},
        create: officers,
      },
    },
    create: {
      ...companyFields,
      officers: {
        create: officers,
      },
    },
    include: { officers: true },
  });
}
