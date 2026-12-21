import type { SummaryProvider } from "./summary-provider";
import {
  getAnalysisWithCompany,
  markProcessing,
  markCompleted,
  markFailed,
} from "./analysis-repository";

export async function processAnalysis(
  analysisId: string,
  provider: SummaryProvider,
) {
  const analysis = await getAnalysisWithCompany(analysisId);
  if (!analysis) {
    throw new Error(`Analyse introuvable : ${analysisId}`);
  }
  await markProcessing(analysisId);

  try {
    const output = await provider.summarize(analysis.company);
    return await markCompleted(analysisId, output);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return await markFailed(analysisId, message);
  }
}
