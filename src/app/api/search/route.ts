import { searchCompanies } from "@/server/search-company";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");
  if (!query || query.length < 3) {
    return Response.json(
      { error: "la recherche doit faire minimum 3 caracteres" },
      { status: 400 },
    );
  }
  try {
    const data = await searchCompanies(query);
    return Response.json({ data: data });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Bad Gateway" }, { status: 502 });
  }
}
