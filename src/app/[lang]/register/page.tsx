import { AuthPage, authMetadata } from "../auth/auth-page";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/register">) {
  return authMetadata((await params).lang, "register");
}

export default async function RegisterPage({
  params,
}: PageProps<"/[lang]/register">) {
  return <AuthPage lang={(await params).lang} mode="register" />;
}
