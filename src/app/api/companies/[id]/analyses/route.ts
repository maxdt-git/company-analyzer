import { AnalysisStatus } from "@/generated/prisma/enums";
import { createAnalysis } from "@/server/analysis-repository";
import { processAnalysis } from "@/server/analysis-service";
import { getCompany } from "@/server/company-repository";
import { GroqSummaryProvider } from "@/server/summary-provider";
import type { NextRequest } from "next/server";

export async function POST(
  _request: NextRequest,
  ctx: RouteContext<"/api/companies/[id]/analyses">,
) {
  const { id } = await ctx.params;
  const company = await getCompany(id);
  if (!company) {
    return Response.json(
      { error: "Aucune entreprise trouvée avec cet id" },
      { status: 404 },
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error("GROQ_API_KEY manquante");
    return Response.json(
      { error: "Erreur configuration serveur" },
      { status: 500 },
    );
  }

  const provider = new GroqSummaryProvider(apiKey);
  const analysis = await createAnalysis(id, provider.model);
  const response = await processAnalysis(analysis.id, provider);
  if (response.status === AnalysisStatus.FAILED) {
    return Response.json({ error: response.error }, { status: 502 });
  }

  return Response.json(response, { status: 201 });
}
