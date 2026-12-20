import type { NextRequest } from "next/server";
import { z } from "zod";
import { searchCompanies } from "@/server/search-company";
import { saveCompany } from "@/server/company-repository";
import type { CompanyData } from "@/server/company";

const saveCompanyBodySchema = z.object({
  siren: z.string().regex(/^\d{9}$/),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const result = saveCompanyBodySchema.safeParse(body);
  if (!result.success) {
    return Response.json(
      { error: "SIREN invalide : 9 chiffres attendus" },
      { status: 400 },
    );
  }
  const { siren } = result.data;

  let results: CompanyData[];
  try {
    results = await searchCompanies(siren);
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Le service de recherche est indisponible" },
      { status: 502 },
    );
  }

  const company = results.find((result) => result.siren === siren);
  if (!company) {
    return Response.json(
      { error: "Aucune entreprise trouvée avec ce SIREN" },
      { status: 404 },
    );
  }

  const saved = await saveCompany(company);
  return Response.json(saved, { status: 201 });
}
