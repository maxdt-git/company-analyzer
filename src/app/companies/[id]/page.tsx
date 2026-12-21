import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCompany } from "@/server/company-repository";
import { getLatestAnalysis } from "@/server/analysis-repository";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GenerateAnalysisButton } from "./analysis-button";

async function CompanyDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const company = await getCompany(id);
  if (!company) {
    notFound();
  }
  const lastAnalysis = await getLatestAnalysis(id);

  return (
    <main className="space-y-8">
      <Link
        href="/companies"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← Retour à la liste
      </Link>

      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{company.name}</h1>
        <p className="text-muted-foreground">SIREN {company.siren}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Informations</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Adresse du siège</dt>
              <dd className="font-medium">
                {company.address ?? "Adresse non communiquée"}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Date de création</dt>
              <dd className="font-medium">
                {company.companyCreation
                  ? company.companyCreation.toLocaleDateString("fr-FR")
                  : "Inconnue"}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dirigeants</CardTitle>
          <CardDescription>
            {company.officers.length} dirigeant(s) déclaré(s) au registre
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y">
            {company.officers.map((officer) => (
              <li
                key={officer.id}
                className="flex items-center justify-between gap-4 py-2"
              >
                <div>
                  <p className="font-medium">{officer.name}</p>
                  <p className="text-muted-foreground">
                    {officer.role ?? "Rôle non renseigné"}
                  </p>
                </div>
                <Badge variant="secondary">
                  {officer.typeOfficer === "NATURAL_PERSON"
                    ? "Personne physique"
                    : "Personne morale"}
                </Badge>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Analyse IA</CardTitle>
          <CardDescription>
            {lastAnalysis
              ? `Générée le ${lastAnalysis.createdAt.toLocaleDateString("fr-FR")} avec ${lastAnalysis.model}`
              : "Aucune analyse pour le moment."}
          </CardDescription>
          <CardAction>
            <GenerateAnalysisButton companyId={company.id} />
          </CardAction>
        </CardHeader>
        {lastAnalysis && (
          <CardContent className="space-y-4">
            <p className="leading-relaxed whitespace-pre-line">
              {lastAnalysis.output}
            </p>
            <p className="text-xs text-muted-foreground">
              Analyse générée par IA, à vérifier avec les données ci-dessus.
            </p>
          </CardContent>
        )}
      </Card>
    </main>
  );
}

export default function Page(props: PageProps<"/companies/[id]">) {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Chargement…</p>}>
      <CompanyDetail params={props.params} />
    </Suspense>
  );
}
