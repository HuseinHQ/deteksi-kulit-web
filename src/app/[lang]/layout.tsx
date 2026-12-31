import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { notFound } from "next/navigation";
import { ThemeProvider } from "next-themes";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import "../globals.css";
import { getDictionary, hasLocale, locales } from "./dictionaries";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
});

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = await getDictionary(lang);
  return {
    title: meta.title,
    description: meta.description,
    alternates: { languages: { id: "/id", en: "/en" } },
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const supabase = await createClient();
  const claims = (await supabase.auth.getClaims()).data?.claims;
  const userName = claims
    ? (claims.user_metadata?.full_name ?? claims.email ?? "")
    : null;

  return (
    <html
      lang={lang}
      suppressHydrationWarning
      className={cn(
        "scroll-smooth antialiased",
        sans.variable,
        mono.variable,
        serif.variable,
      )}
      data-scroll-behavior="smooth"
    >
      <body className="flex min-h-svh flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SiteHeader lang={lang} t={t} userName={userName} />
          {children}
          <SiteFooter lang={lang} t={t} />
        </ThemeProvider>
      </body>
    </html>
  );
}
