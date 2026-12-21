import type { CompanyData, OfficerData } from "@/server/company";
import Groq from "groq-sdk";

const SYSTEM_PROMPT = `Tu es analyste en due diligence pour un fonds d'investissement.
Ta mission : rédiger une synthèse factuelle d'une entreprise française à partir des seules données fournies, issues du registre officiel des entreprises.

Règles impératives :
- Utilise uniquement les données fournies. N'ajoute aucune information extérieure (chiffre d'affaires, effectifs, levées de fonds, actualité, secteur d'activité...), même si tu crois la connaître.
- Si une donnée est absente ou "non renseignée", écris-le explicitement au lieu de la deviner.
- Distingue les faits de tes déductions : introduis chaque déduction par "Cela suggère que".
- Ne donne aucune recommandation d'investissement.

Format de réponse : texte brut en français, sans Markdown, entre 120 et 200 mots, avec exactement ces 5 rubriques :
Identité : nom, SIREN, adresse du siège.
Ancienneté : date de création et âge de l'entreprise, calculé à partir de la date du jour fournie.
Gouvernance : nombre de dirigeants, répartition entre personnes physiques et personnes morales, rôles clés (présidence, direction générale, commissaires aux comptes). Reprends tels quels les décomptes fournis, ne les recalcule pas.
Points d'attention : éléments notables observables dans les données uniquement.
Données manquantes : informations absentes ou non renseignées.`;

function formatOfficer(officer: OfficerData): string {
  const type =
    officer.typeOfficer === "NATURAL_PERSON"
      ? "personne physique"
      : "personne morale";
  const role = officer.role ?? "rôle non renseigné";
  const birth = officer.birthdate ? `, naissance : ${officer.birthdate}` : "";
  return `- ${officer.name} : ${role} (${type}${birth})`;
}

export function buildCompanyPrompt(company: CompanyData): string {
  const creation = company.companyCreation
    ? company.companyCreation.toLocaleDateString("fr-FR")
    : "non renseignée";
  const officers =
    company.officers.length > 0
      ? company.officers.map(formatOfficer).join("\n")
      : "Aucun dirigeant renseigné.";
  const legalPersons = company.officers.filter(
    (officer) => officer.typeOfficer === "LEGAL_PERSON",
  );
  const naturalPersons = company.officers.filter(
    (officer) => officer.typeOfficer === "NATURAL_PERSON",
  );

  return `Date du jour : ${new Date().toLocaleDateString("fr-FR")}

Entreprise :
- Nom : ${company.name}
- SIREN : ${company.siren}
- Adresse du siège : ${company.address ?? "non renseignée"}
- Date de création : ${creation}

Dirigeants (${company.officers.length}) :
${officers}
Répartition : ${naturalPersons.length} personnes physiques, ${legalPersons.length} personnes morales`;
}

export interface SummaryProvider {
  readonly model: string;

  summarize(company: CompanyData): Promise<string>;
}

export class FakeSummaryProvider implements SummaryProvider {
  readonly model = "fake";

  async summarize(company: CompanyData) {
    return `${company.name} a ${company.officers.length} dirigeants.`;
  }
}

export class GroqSummaryProvider implements SummaryProvider {
  readonly model = "openai/gpt-oss-20b";
  private readonly client: Groq;

  constructor(apiKey: string) {
    this.client = new Groq({ apiKey: apiKey });
  }

  async summarize(company: CompanyData) {
    const userPrompt = buildCompanyPrompt(company);

    const completion = await this.client.chat.completions.create({
      model: this.model,
      temperature: 0.2,
      reasoning_effort: "low",
      max_completion_tokens: 4096,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    });
    const response = completion.choices[0]?.message?.content;
    if (!response) {
      throw new Error("L'analyse n'a pas pu être effectuée");
    }
    return response;
  }
}
