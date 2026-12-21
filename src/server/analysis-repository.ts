import { prisma } from "@/lib/prisma";
import { AnalysisStatus } from "@/generated/prisma/enums";
import { SummaryProvider } from "./summary-provider";
import { getCompany } from "./company-repository";

export async function createAnalysis(companyId: string, model: string) {
  return prisma.aIAnalysis.create({
    data: {
      companyId: companyId,
      model: model,
      status: AnalysisStatus.PENDING,
    },
  });
}

export async function markProcessing(id: string) {
  return prisma.aIAnalysis.update({
    where: { id },
    data: {
      status: AnalysisStatus.PROCESSING,
      startedAt: new Date(),
    },
  });
}

export async function markCompleted(id: string, output: string) {
  return prisma.aIAnalysis.update({
    where: { id },
    data: {
      status: AnalysisStatus.COMPLETED,
      output: output,
    },
  });
}

export async function markFailed(id: string, error: string) {
  return prisma.aIAnalysis.update({
    where: { id },
    data: {
      status: AnalysisStatus.FAILED,
      error: error,
    },
  });
}

export async function getAnalysisWithCompany(id: string) {
  return prisma.aIAnalysis.findUnique({
    where: { id },
    include: {
      company: { include: { officers: true } },
    },
  });
}

export async function getLatestAnalysis(companyId: string) {
  return prisma.aIAnalysis.findFirst({
    where: {
      companyId: companyId,
      status: AnalysisStatus.COMPLETED,
    },
    orderBy: { createdAt: "desc" },
  });
}
