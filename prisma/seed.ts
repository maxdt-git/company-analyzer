import { prisma } from "@/lib/prisma";
import { searchCompanies } from "@/server/search-company";
import { saveCompany } from "@/server/company-repository";

const queries = [
  "histia",
  "doctolib",
  "mistral ai",
  "blablacar",
  "qonto",
  "alan",
];

async function main() {
  for (const query of queries) {
    const [first] = await searchCompanies(query);
    if (!first) {
      console.warn(`No result for "${query}"`);
      continue;
    }
    const saved = await saveCompany(first);
    console.log(
      `${saved.name} (${saved.siren}) - ${saved.officers.length} officers`,
    );
  }
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
