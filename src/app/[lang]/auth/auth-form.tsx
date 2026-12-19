"use client";

import { Loader2Icon, MailCheckIcon, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import type { Dictionary, Locale } from "@/app/[lang]/dictionaries";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, signUp } from "./actions";

export function AuthForm({
  mode,
  lang,
  t,
}: {
  mode: "login" | "register";
  lang: Locale;
  t: Dictionary["auth"];
}) {
  const [state, action, pending] = useActionState(
    mode === "login" ? signIn : signUp,
    {},
  );
  const page = t[mode];
  const register = mode === "register";

  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="lang" value={lang} />
      {register && (
        <div className="space-y-2">
          <Label htmlFor="name">{t.name}</Label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            className="h-10"
          />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="email">{t.email}</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          className="h-10"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">{t.password}</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete={register ? "new-password" : "current-password"}
          required
          minLength={register ? 8 : undefined}
          maxLength={72}
          aria-describedby={register ? "password-hint" : undefined}
          className="h-10"
        />
        {register && (
          <p id="password-hint" className="text-xs text-muted-foreground">
            {t.passwordHint}
          </p>
        )}
      </div>

      <div aria-live="polite">
        {state.error && (
          <Alert variant="destructive">
            <TriangleAlertIcon />
            <AlertDescription>{t.errors[state.error]}</AlertDescription>
          </Alert>
        )}
        {state.checkEmail && (
          <Alert>
            <MailCheckIcon />
            <AlertDescription>{t.checkEmail}</AlertDescription>
          </Alert>
        )}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending && (
          <Loader2Icon data-icon="inline-start" className="animate-spin" />
        )}
        {pending ? t.pending : page.submit}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {page.switch}{" "}
        <Link
          href={`/${lang}/${register ? "login" : "register"}`}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {page.switchLink}
        </Link>
      </p>
    </form>
  );
}
