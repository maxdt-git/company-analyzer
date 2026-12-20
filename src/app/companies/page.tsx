import { Suspense } from "react";
import { listCompanies } from "@/server/company-repository";
import Link from "next/link";
import { SearchForm } from "./search-form";

// first components - read base et display list
async function CompanyList() {
  const companies = await listCompanies();
  if (companies.length === 0) {
    return <p>Aucune entreprise enregistrée</p>;
  }
  return (
    <ul>
      {companies.map((company) => (
        <li key={company.id}>
          <Link href={`/companies/${company.id}`}>{company.name}</Link> -{" "}
          {company.siren}
        </li>
      ))}
    </ul>
  );
}

// second components - the page
export default function CompaniesPage() {
  return (
    <main>
      <h1>Entreprises analysées</h1>
      <SearchForm />
      <h2>Entreprises enregistrées</h2>
      <Suspense fallback={<p>Chargement…</p>}>
        <CompanyList />
      </Suspense>
    </main>
  );
}
