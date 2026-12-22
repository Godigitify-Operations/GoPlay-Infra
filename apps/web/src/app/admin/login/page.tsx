"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@goplay/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@goplay/ui/components/card";
import { Input } from "@goplay/ui/components/input";
import { Label } from "@goplay/ui/components/label";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { adminApi, ApiError, unwrap } from "@/lib/admin/api";
import { keys } from "@/lib/admin/hooks";

const schema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
type Values = z.infer<typeof schema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  async function onSubmit(values: Values) {
    setFormError(null);
    try {
      const me = await unwrap(adminApi.POST("/api/auth/login", { body: values }));
      queryClient.setQueryData(keys.me, me);
      router.replace("/admin");
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Login failed. Please try again.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <p className="mb-2 text-2xl font-bold">
            <span className="text-brand-red">go</span>
            <span className="text-brand-green">PLAY</span>{" "}
            <span className="text-sm text-ink">INFRA</span>
          </p>
          <CardTitle>Admin login</CardTitle>
          <CardDescription>For the GoPlay team only.</CardDescription>
        </CardHeader>
        <CardContent>
          <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                autoFocus
                aria-invalid={!!errors.email}
                {...register("email")}
              />
              {errors.email ? (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              ) : null}
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                {...register("password")}
              />
              {errors.password ? (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              ) : null}
            </div>
            {formError ? (
              <p
                role="alert"
                className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {formError}
              </p>
            ) : null}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : null}
              Log in
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
