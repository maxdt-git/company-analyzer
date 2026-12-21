"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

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
    <div>
      {isError && <p>L’analyse a échoué</p>}
      <button disabled={isPending} onClick={() => mutate()}>
        {isPending ? "Analyse en cours..." : "Générer une analyse"}
      </button>
    </div>
  );
}
