import { z } from "zod";
import { OfficerType } from "@/generated/prisma/enums";

const naturalPersonSchema = z.object({
  type_dirigeant: z.literal("personne physique"),
  nom: z.string(),
  prenoms: z.string().nullable(),
  date_de_naissance: z.string().nullable(),
  qualite: z.string().nullable(),
});

const legalPersonSchema = z.object({
  type_dirigeant: z.literal("personne morale"),
  denomination: z.string(),
  qualite: z.string().nullable(),
});

const officerSchema = z.discriminatedUnion("type_dirigeant", [
  naturalPersonSchema,
  legalPersonSchema,
]);

const companySchema = z.object({
  siren: z.string(),
  nom_complet: z.string(),
  date_creation: z.string().nullable(),
  siege: z.object({ adresse: z.string().nullable() }),
  dirigeants: z.array(officerSchema),
});

const searchResponseSchema = z.object({
  results: z.array(companySchema),
});

type ApiCompany = z.infer<typeof companySchema>;

type ApiOfficer = z.infer<typeof officerSchema>;

type OfficerData = {
  name: string;
  role: string | null;
  birthdate: string | null;
  typeOfficer: OfficerType;
};

type CompanyData = {
  siren: string;
  name: string;
  address: string | null;
  companyCreation: Date | null;
  officers: OfficerData[];
};

function mapOfficer(officer: ApiOfficer): OfficerData {
  if (officer.type_dirigeant === "personne morale") {
    return {
      name: officer.denomination,
      role: officer.qualite,
      birthdate: null,
      typeOfficer: OfficerType.LEGAL_PERSON,
    };
  }
  return {
    name: officer.prenoms ? `${officer.prenoms} ${officer.nom}` : officer.nom,
    role: officer.qualite,
    birthdate: officer.date_de_naissance,
    typeOfficer: OfficerType.NATURAL_PERSON,
  };
}

function mapCompany(company: ApiCompany): CompanyData {
  return {
    siren: company.siren,
    name: company.nom_complet,
    address: company.siege.adresse,
    companyCreation: company.date_creation
      ? new Date(company.date_creation)
      : null,
    officers: company.dirigeants.map(mapOfficer),
  };
}

export async function searchCompanies(query: string): Promise<CompanyData[]> {
  const url = `https://recherche-entreprises.api.gouv.fr/search?q=${encodeURIComponent(query)}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Error ${response.status}`);
  }

  const read = await response.json();
  const parsed = searchResponseSchema.parse(read);

  const result = parsed.results.map(mapCompany);

  return result;
}
