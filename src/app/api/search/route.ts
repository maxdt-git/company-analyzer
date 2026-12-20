import { searchCompanies } from "@/server/search-company";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");
  if (!query || query.length < 3) {
    return Response.json(
      { error: "La recherche doit faire au moins 3 caractères" },
      { status: 400 },
    );
  }
  try {
    const data = await searchCompanies(query);
    return Response.json({ data: data });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Le service de recherche est indisponible" },
      { status: 502 },
    );
  }
}
