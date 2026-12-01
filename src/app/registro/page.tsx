import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { limpiarRef } from "@/lib/recomendacion";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export const metadata: Metadata = {
  title: "Empezá gratis",
  description:
    "Creá tu barbería en TijerApp y probá 14 días gratis, sin tarjeta.",
};

/** La barbería del link `?ref=`, si existe. Cualquier falla = sin recomendación. */
async function barberiaQueRecomienda(ref: string | null) {
  if (!ref) return null;
  try {
    const { data } = await getSupabaseAdminClient()
      .from("barbershops")
      .select("slug, name")
      .eq("slug", ref)
      .maybeSingle();
    return data ? { slug: data.slug as string, nombre: data.name as string } : null;
  } catch {
    return null;
  }
}

export default async function RegistroPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  const { ref } = await searchParams;
  const recomendada = await barberiaQueRecomienda(
    limpiarRef(Array.isArray(ref) ? ref[0] : ref),
  );
  return <RegisterForm recomendadaPor={recomendada} />;
}
