"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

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

  function onInvalid() {
    setSubmittedQuery(null);
  }

  // affichage
  return (
    <section className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Rechercher une entreprise</CardTitle>
          <CardDescription>
            Par nom ou par numéro SIREN, dans le registre officiel.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="flex gap-3">
            <div className="flex-1 space-y-1">
              <Input
                {...register("query")}
                placeholder="Ex. Doctolib ou 794598813"
                aria-invalid={errors.query ? true : undefined}
              />
              {errors.query && (
                <p className="text-sm text-destructive">
                  {errors.query.message}
                </p>
              )}
            </div>
            <Button type="submit" variant="brand">
              Rechercher
            </Button>
          </form>
        </CardContent>
      </Card>

      {isFetching && (
        <p className="text-sm text-muted-foreground">Recherche en cours…</p>
      )}
      {isError && (
        <p className="text-sm text-destructive">
          La recherche a échoué, réessayez.
        </p>
      )}
      {isSaveError && (
        <p className="text-sm text-destructive">
          Impossible d’enregistrer l’entreprise.
        </p>
      )}
      {data && data.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Aucune entreprise trouvée.
        </p>
      )}
      {data && data.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight">
            Résultats de recherche
          </h2>
          <ul className="divide-y rounded-xl bg-card ring-1 ring-foreground/10">
            {data.map((company) => (
              <li
                key={company.siren}
                className="flex items-center justify-between gap-4 px-4 py-3"
              >
                <div>
                  <p className="font-medium">{company.name}</p>
                  <p className="text-sm text-muted-foreground">
                    SIREN {company.siren}
                  </p>
                </div>
                <Button
                  variant="outline"
                  disabled={isPending}
                  onClick={() => mutate(company.siren)}
                >
                  Enregistrer
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
