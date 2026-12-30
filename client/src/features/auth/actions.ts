"use server";

import { redirect } from "next/navigation";

import { routes } from "@/config/routes";
import { authUserSchema, loginSchema } from "@/features/auth/schemas";
import { ApiError, apiFetch } from "@/server/api";
import { createSession, deleteSession } from "@/server/session";

export interface LoginActionState {
  error: string | null;
  fieldErrors?: {
    email?: string;
    password?: string;
  };
}

function getSafeRedirectPath(rawNext: string | undefined, fallback: string): string {
  if (
    !rawNext ||
    !rawNext.startsWith("/") ||
    rawNext.startsWith("//") ||
    rawNext.includes("\\")
  ) {
    return fallback;
  }

  try {
    const target = new URL(rawNext, "https://goplay.invalid");
    if (target.origin !== "https://goplay.invalid") {
      return fallback;
    }
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return fallback;
  }
}

async function authenticateCredentials(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") || undefined,
  });

  if (!parsed.success) {
    const flattened = parsed.error.flatten().fieldErrors;
    return {
      ok: false as const,
      state: {
        error: "Please check the fields below.",
        fieldErrors: {
          email: flattened.email?.[0],
          password: flattened.password?.[0],
        },
      },
    };
  }

  try {
    const data = await apiFetch<unknown>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: parsed.data.email,
        password: parsed.data.password,
      }),
    });
    const user = authUserSchema.parse(data);
    return { ok: true as const, user, next: parsed.data.next };
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.status === 401) {
        return { ok: false as const, state: { error: "Invalid email or password." } };
      }
      if (err.status === 403) {
        return { ok: false as const, state: { error: "This account is blocked." } };
      }
      return {
        ok: false as const,
        state: { error: err.message || "Unable to sign in right now." },
      };
    }
    return {
      ok: false as const,
      state: { error: "Authentication service is unavailable. Please try again." },
    };
  }
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const result = await authenticateCredentials(formData);
  if (!result.ok) {
    return result.state;
  }

  await createSession(result.user.id, result.user.role);
  const fallback =
    result.user.role === "admin" ? routes.admin.dashboard : routes.public.account;
  redirect(getSafeRedirectPath(result.next, fallback));
}

export async function adminLoginAction(
  _prevState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const result = await authenticateCredentials(formData);
  if (!result.ok) {
    return result.state;
  }

  if (result.user.role !== "admin") {
    return { error: "This account does not have admin access." };
  }

  await createSession(result.user.id, result.user.role);
  redirect(getSafeRedirectPath(result.next, routes.admin.dashboard));
}

export async function logoutAction(): Promise<void> {
  await deleteSession();
  redirect(routes.public.login);
}

export async function adminLogoutAction(): Promise<void> {
  await deleteSession();
  redirect(routes.admin.login);
}
