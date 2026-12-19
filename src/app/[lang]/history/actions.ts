"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { hasLocale } from "../dictionaries";

/** Hapus satu riwayat: foto dulu (data sensitif), baru barisnya. RLS membatasi ke milik sendiri. */
export async function deleteDiagnosis(
  lang: string,
  id: string,
): Promise<{ error: true }> {
  if (!hasLocale(lang) || !z.uuid().safeParse(id).success)
    return { error: true };

  const supabase = await createClient();
  const { data: row } = await supabase
    .from("diagnoses")
    .select("image_path")
    .eq("id", id)
    .maybeSingle();
  if (!row) return { error: true };

  const removed = await supabase.storage
    .from("diagnoses")
    .remove([row.image_path]);
  if (removed.error) {
    console.error("Hapus foto gagal:", removed.error);
    return { error: true };
  }
  const { error } = await supabase.from("diagnoses").delete().eq("id", id);
  if (error) {
    console.error("Hapus riwayat gagal:", error);
    return { error: true };
  }
  redirect(`/${lang}/history`);
}
