"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

const searchSchema = z.object({
  query: z.string().min(3, "3 caractères minimum"),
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

async function saveCompanyRequest(siren: string): Promise<{ id: string }> {
  const response = await fetch("/api/companies", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ siren }),
  });
  if (!response.ok) {
    throw new Error(`Error: ${response.status}`);
  }
  const data = await response.json();

  return data;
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

  const router = useRouter();

  const {
    mutate,
    isPending,
    isError: isSaveError,
  } = useMutation({
    mutationFn: (siren: string) => saveCompanyRequest(siren),
    onSuccess: (result) => {
      router.push(`/companies/${result.id}`);
    },
  });

  // fonctions d'evenements
  function onSubmit(values: SearchValues) {
    setSubmittedQuery(values.query);
  }

  // affichage
  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)}>
        <input {...register("query")} placeholder="Nom ou SIREN" />
        {errors.query && <p>{errors.query.message}</p>}
        <button type="submit">Rechercher</button>
      </form>
      {isFetching && <p>Recherche en cours…</p>}
      {isError && <p>La recherche a échoué, réessayez</p>}
      {isSaveError && <p>Impossible d’enregistrer l’entreprise</p>}
      {data && data.length === 0 && <p>Aucune entreprise trouvée</p>}
      {data && (
        <div>
          <h2>Résultats de recherche</h2>
          <ul>
            {data.map((company) => (
              <li key={company.siren}>
                {company.name} - {company.siren}
                <button
                  disabled={isPending}
                  onClick={() => mutate(company.siren)}
                >
                  Enregistrer
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
