"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

const searchSchema = z.object({
  query: z.string().min(3, "3 caracteres minimum"),
});

type SearchValues = z.infer<typeof searchSchema>;

async function fetchSearch(
  query: string,
): Promise<{ siren: string; name: string }[]> {
  const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
  if (!response.ok) {
    throw new Error(`Error: ${response.status}`);
  }
  const data = await response.json();

  return data.data;
}

export function SearchForm() {
  // les hooks
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SearchValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { query: "" },
  });

  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);

  const { data, isFetching, isError } = useQuery({
    queryKey: ["search", submittedQuery],
    queryFn: () => fetchSearch(submittedQuery!),
    enabled: submittedQuery !== null,
  });

  // fonctions d'evenements
  function onSubmit(values: SearchValues) {
    setSubmittedQuery(values.query);
  }

  // affichage
  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <input {...register("query")} placeholder="nom ou siren" />
        {errors.query && <p>{errors.query.message}</p>}
        <button type="submit">Rechercher</button>
      </form>
      {isFetching && <p>Recherche en cours...</p>}
      {isError && <p>Recherche echouee, reessayez</p>}
      {data && data.length === 0 && <p>Aucune entreprise trouveee</p>}
      {data && (
        <div>
          Resultats de recherche
          <ul>
            {data.map((company) => (
              <li key={company.siren}>
                {company.name} - {company.siren}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
