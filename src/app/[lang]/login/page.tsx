import { AuthPage, authMetadata } from "../auth/auth-page";

export async function generateMetadata({ params }: PageProps<"/[lang]/login">) {
  return authMetadata((await params).lang, "login");
}

export default async function LoginPage({
  params,
}: PageProps<"/[lang]/login">) {
  return <AuthPage lang={(await params).lang} mode="login" />;
}
