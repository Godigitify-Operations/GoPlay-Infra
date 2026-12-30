"use client";

import Link from "next/link";
import { useActionState } from "react";

import { FormField } from "@/components/sections/form-field";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { routes } from "@/config/routes";
import { authCopy as copy } from "@/content/en/account";
import { loginAction, type LoginActionState } from "@/features/auth/actions";

const initialState: LoginActionState = { error: null };

type LoginFormProps = {
  nextPath?: string;
};

export function LoginForm({ nextPath }: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 rounded-xl border bg-card p-6 shadow-xs md:p-8">
      <div className="flex flex-col gap-2">
        <span className="inline-flex w-fit items-center rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
          GoPlay Infra
        </span>
        <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
        <p className="text-muted-foreground">
          Enter your email and password to continue.
        </p>
      </div>

      <form action={formAction} className="flex flex-col gap-5" noValidate>
        {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}

        {state.error ? (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm font-medium text-destructive"
          >
            {state.error}
          </div>
        ) : null}

        <div className="flex flex-col gap-1">
          <FormField
            label={copy.email}
            name="email"
            type="email"
            autoComplete="email"
          />
          {state.fieldErrors?.email ? (
            <p className="text-sm text-destructive">{state.fieldErrors.email}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1">
          <FormField
            label={copy.password}
            name="password"
            type="password"
            autoComplete="current-password"
          />
          {state.fieldErrors?.password ? (
            <p className="text-sm text-destructive">{state.fieldErrors.password}</p>
          ) : null}
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="h-11 text-base font-semibold"
        >
          {isPending ? (
            <Spinner className="size-4" aria-label="Signing in" />
          ) : (
            copy.login.submit
          )}
        </Button>
      </form>

      <div className="flex flex-col gap-2 text-sm">
        <Link
          href={routes.public.forgotPassword}
          className="font-semibold text-primary hover:underline"
        >
          {copy.login.forgot}
        </Link>
        <Link
          href={routes.public.register}
          className="font-semibold text-primary hover:underline"
        >
          {copy.login.register}
        </Link>
      </div>
    </div>
  );
}
