"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

async function saveAnalysis(companyId: string) {
  const response = await fetch(`/api/companies/${companyId}/analyses`, {
    method: "POST",
  });
  if (!response.ok) {
    throw new Error(`Error: ${response.status}`);
  }
  const data = await response.json();

  return data;
}

export function GenerateAnalysisButton({ companyId }: { companyId: string }) {
  const router = useRouter();

  const { mutate, isPending, isError } = useMutation({
    mutationFn: () => saveAnalysis(companyId),
    onSuccess: () => router.refresh(),
  });

  return (
    <div className="flex flex-col items-end gap-2">
      <Button variant="brand" disabled={isPending} onClick={() => mutate()}>
        {isPending ? "Analyse en cours…" : "Générer une analyse"}
      </Button>
      {isError && (
        <p className="text-sm text-destructive">L’analyse a échoué.</p>
      )}
    </div>
  );
}
