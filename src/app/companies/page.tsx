import { Suspense } from "react";
import Link from "next/link";
import { listCompanies } from "@/server/company-repository";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SearchForm } from "./search-form";

// Server Component: reads the saved companies from the database
async function CompanyList() {
  const companies = await listCompanies();
  if (companies.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Aucune entreprise enregistrée pour le moment.
      </p>
    );
  }
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {companies.map((company) => (
        <li key={company.id}>
          <Link href={`/companies/${company.id}`} className="block">
            <Card className="transition hover:ring-brand">
              <CardHeader>
                <CardTitle>{company.name}</CardTitle>
                <CardDescription>SIREN {company.siren}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function CompaniesPage() {
  return (
    <main className="space-y-10">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">
          Entreprises{" "}
          <span className="bg-brand px-2 text-white shadow-[3px_3px_0_var(--color-brand-dark)]">
            analysées
          </span>
        </h1>
        <p className="text-muted-foreground">
          Recherchez une entreprise française, enregistrez-la, puis générez une
          synthèse par IA.
        </p>
      </header>

      <SearchForm />

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight">
          Entreprises enregistrées
        </h2>
        <Suspense
          fallback={
            <p className="text-sm text-muted-foreground">Chargement…</p>
          }
        >
          <CompanyList />
        </Suspense>
      </section>
    </main>
  );
}
