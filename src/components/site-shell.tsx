import { HistoryIcon, LogOutIcon } from "lucide-react";
import Link from "next/link";
import { signOut } from "@/app/[lang]/auth/actions";
import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";
import { LanguageSwitch, ThemeToggle } from "@/components/header-controls";
import { Button, buttonVariants } from "@/components/ui/button";

export function Logo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 text-primary">
      <circle
        cx="12"
        cy="12"
        r="10.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="13.5" cy="10.5" r="4" fill="currentColor" />
    </svg>
  );
}

export function SiteHeader({
  lang,
  t,
  userName,
}: {
  lang: Locale;
  t: Dictionary;
  /** null = belum login */
  userName: string | null;
}) {
  // Pakai /{lang}#id agar link section juga berfungsi dari halaman lain.
  const nav = [
    { href: `/${lang}#tentang-kulit`, label: t.nav.skin },
    { href: `/${lang}#cara-kerja`, label: t.nav.how },
    { href: `/${lang}#penyakit`, label: t.nav.diseases },
    { href: `/${lang}#tentang`, label: t.nav.about },
    { href: `/${lang}#faq`, label: t.nav.faq },
  ];

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Link
          href={`/${lang}`}
          className="flex shrink-0 items-center gap-2 font-medium whitespace-nowrap"
        >
          <Logo />
          <span className="hidden sm:inline">{t.brand}</span>
        </Link>
        <nav aria-label="Utama" className="hidden md:block">
          <ul className="flex items-center gap-1 text-sm text-muted-foreground">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="rounded-lg px-2.5 py-1.5 transition-colors hover:text-foreground"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <LanguageSwitch lang={lang} label={t.nav.switchLanguage} />
          <ThemeToggle label={t.nav.theme} />
          {userName && (
            <Link
              href={`/${lang}/history`}
              aria-label={t.nav.history}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              <HistoryIcon data-icon="inline-start" />
              <span className="hidden sm:inline">{t.nav.history}</span>
            </Link>
          )}
          {userName ? (
            <form
              action={signOut.bind(null, lang)}
              className="flex items-center"
            >
              <span className="hidden max-w-40 truncate px-2 text-sm text-muted-foreground lg:inline">
                {userName}
              </span>
              <Button
                type="submit"
                variant="ghost"
                size="icon"
                aria-label={t.nav.logout}
                title={t.nav.logout}
              >
                <LogOutIcon />
              </Button>
            </form>
          ) : (
            <Link
              href={`/${lang}/login`}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              {t.nav.login}
            </Link>
          )}
          <Link
            href={`/${lang}/detect`}
            className={buttonVariants({
              size: "sm",
              className: "ml-1 sm:ml-2",
            })}
          >
            {t.nav.cta}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ lang, t }: { lang: Locale; t: Dictionary }) {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Logo />
          <span className="font-medium text-foreground">{t.brand}</span>
          <span className="hidden sm:inline">· {t.footer.tagline}</span>
        </div>
        <Link
          href={`/${lang}/evaluation`}
          className="transition-colors hover:text-foreground sm:ml-auto"
        >
          {t.footer.evaluation}
        </Link>
        <p>
          © {new Date().getFullYear()} · {t.footer.note}
        </p>
      </div>
    </footer>
  );
}
