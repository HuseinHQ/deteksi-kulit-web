"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Button, buttonVariants } from "@/components/ui/button";

export function ThemeToggle({ label }: { label: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      {/* Ikon dipilih lewat CSS agar tidak ada hydration mismatch */}
      <SunIcon className="dark:hidden" />
      <MoonIcon className="hidden dark:block" />
    </Button>
  );
}

export function LanguageSwitch({
  lang,
  label,
}: {
  lang: string;
  label: string;
}) {
  const pathname = usePathname();
  const target = lang === "id" ? "en" : "id";
  const href = pathname.replace(/^\/(id|en)(?=\/|$)/, `/${target}`);
  return (
    <Link
      href={href}
      hrefLang={target}
      aria-label={label}
      title={label}
      className={buttonVariants({
        variant: "ghost",
        size: "sm",
        className: "font-mono text-xs uppercase tracking-wider",
      })}
    >
      {target}
    </Link>
  );
}
