import { getCompany } from "@/server/company-repository";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";

async function CompanyDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const company = await getCompany(id);
  if (!company) {
    notFound();
  }

  return (
    <main>
      <Link href="/companies">Retour a la liste</Link>
      <h1>{company.name}</h1>
      <ul>
        <li>SIREN: {company.siren}</li>
        <li>{company.address ? company.address : "Pas d'adresse donnee"}</li>
        <li>
          {company.companyCreation
            ? `Date de creation: ${company.companyCreation?.toLocaleDateString("fr-FR")}`
            : "Date de creation de l'entreprise inconnue"}
        </li>
      </ul>
      <h2>Dirigeants</h2>
      <ul>
        {company.officers.map((officer) => (
          <li key={officer.id}>
            {officer.role ? `${officer.name} - ${officer.role}` : officer.name}
          </li>
        ))}
      </ul>
    </main>
  );
}

export default function Page(props: PageProps<"/companies/[id]">) {
  return (
    <Suspense fallback={<p>Chargement...</p>}>
      <CompanyDetail params={props.params} />
    </Suspense>
  );
}
