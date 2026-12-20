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
      <Link href="/companies">← Retour à la liste</Link>
      <h1>{company.name}</h1>
      <ul>
        <li>SIREN : {company.siren}</li>
        <li>{company.address ? company.address : "Adresse non communiquée"}</li>
        <li>
          {company.companyCreation
            ? `Date de création : ${company.companyCreation.toLocaleDateString("fr-FR")}`
            : "Date de création inconnue"}
        </li>
      </ul>
      <h2>Dirigeants</h2>
      <ul>
        {company.officers.map((officer) => (
          <li key={officer.id}>
            {officer.role ? `${officer.name} — ${officer.role}` : officer.name}
          </li>
        ))}
      </ul>
    </main>
  );
}

export default function Page(props: PageProps<"/companies/[id]">) {
  return (
    <Suspense fallback={<p>Chargement…</p>}>
      <CompanyDetail params={props.params} />
    </Suspense>
  );
}
