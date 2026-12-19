"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const searchSchema = z.object({
  query: z.string().min(3, "3 caracteres minimum"),
});

type SearchValues = z.infer<typeof searchSchema>;

export function SearchForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SearchValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { query: "" },
  });

  function onSubmit(values: SearchValues) {
    console.log(values);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("query")} placeholder="nom ou siren" />
      {errors.query && <p>{errors.query.message}</p>}
      <button type="submit">Rechercher</button>
    </form>
  );
}
