import { Suspense } from "react";
import { listCompanies } from "@/server/company-repository";

// first components - read base et display list
async function CompanyList() {
  const companies = await listCompanies();
  if (companies.length === 0) {
    return <p>Aucune entreprise enregistree</p>
  }
  return (
    <ul>
      {companies.map((company) => (
        <li key={company.id}>
          {company.name} - {company.siren}
        </li>
      ))}
    </ul>
  );
}

// second components - the page
export default function CompaniesPage() {
  return (
    <main>
      <h1>Entreprises analysees</h1>
      <Suspense fallback={<p>Chargement...</p>}>
        <CompanyList />
      </Suspense>
    </main>
  );
}
