"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { hasLocale } from "../dictionaries";

export type AuthError =
  | "invalid_input"
  | "invalid_credentials"
  | "email_taken"
  | "email_invalid"
  | "weak_password"
  | "email_not_confirmed"
  | "rate_limited"
  | "unknown";
export type AuthState = {
  error?: AuthError;
  email?: string;
  checkEmail?: boolean;
};

const Login = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(72),
});
const Register = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(254),
  password: z.string().min(8).max(72), // 72 = batas bcrypt
});

const langOf = (fd: FormData) => {
  const l = String(fd.get("lang"));
  return hasLocale(l) ? l : "id";
};

function toAuthError(code: string | undefined): AuthError {
  switch (code) {
    case "invalid_credentials":
      return "invalid_credentials";
    case "user_already_exists":
    case "email_exists":
      return "email_taken";
    case "email_address_invalid":
      return "email_invalid";
    case "weak_password":
      return "weak_password";
    case "email_not_confirmed":
      return "email_not_confirmed";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "rate_limited";
    default:
      return "unknown";
  }
}

export async function signIn(
  _prev: AuthState,
  fd: FormData,
): Promise<AuthState> {
  const email = String(fd.get("email") ?? "");
  const input = Login.safeParse(Object.fromEntries(fd));
  if (!input.success) return { error: "invalid_input", email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(input.data);
  if (error) return { error: toAuthError(error.code), email };
  redirect(`/${langOf(fd)}/detect`);
}

export async function signUp(
  _prev: AuthState,
  fd: FormData,
): Promise<AuthState> {
  const email = String(fd.get("email") ?? "");
  const input = Register.safeParse(Object.fromEntries(fd));
  if (!input.success) return { error: "invalid_input", email };

  const { name, ...credentials } = input.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    ...credentials,
    options: { data: { full_name: name } },
  });
  if (error) {
    if (toAuthError(error.code) === "unknown") console.error("signUp:", error);
    return { error: toAuthError(error.code), email };
  }
  // ponytail: tanpa route konfirmasi email. Matikan "Confirm email" di dashboard;
  // jika tetap aktif, pengguna diminta cek email lalu masuk manual.
  if (!data.session) return { checkEmail: true, email };
  redirect(`/${langOf(fd)}/detect`);
}

export async function signOut(lang: string) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`/${hasLocale(lang) ? lang : "id"}`);
}
