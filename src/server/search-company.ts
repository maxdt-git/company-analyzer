import { z } from "zod";

export const naturalPersonSchema = z.object({
  type_dirigeant: z.literal("personne physique"),
  nom: z.string(),
  prenoms: z.string().nullable(),
  date_de_naissance: z.string().nullable(),
  qualite: z.string().nullable(),
});

export const legalPersonSchema = z.object({
  type_dirigeant: z.literal("personne morale"),
  denomination: z.string(),
  qualite: z.string().nullable(),
});

export const officerSchema = z.discriminatedUnion("type_dirigeant", [
  naturalPersonSchema,
  legalPersonSchema,
]);

export const companySchema = z.object({
  siren: z.string(),
  nom_complet: z.string(),
  date_creation: z.string().nullable(),
  siege: z.object({ adresse: z.string() }),
  dirigeants: z.array(officerSchema),
});

export const searchResponseSchema = z.object({
  results: z.array(companySchema),
});
