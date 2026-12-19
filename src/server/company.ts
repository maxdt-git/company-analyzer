import { OfficerType } from "@/generated/prisma/enums";

export type OfficerData = {
  name: string;
  role: string | null;
  birthdate: string | null;
  typeOfficer: OfficerType;
};

export type CompanyData = {
  siren: string;
  name: string;
  address: string | null;
  companyCreation: Date | null;
  officers: OfficerData[];
};
