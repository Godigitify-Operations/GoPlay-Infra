"use client";

import { useEffect } from "react";
import { HiOutlineArrowPath, HiOutlineExclamationCircle } from "react-icons/hi2";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  useErrorMessage,
  useErrorToast,
} from "@/features/admin-shared/components/error-messages-provider";
import { ERROR_CODES } from "@/lib/errors";

export default function AdminCatalogueCategoriesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const getError = useErrorMessage();
  const showErrorToast = useErrorToast();

  useEffect(() => {
    showErrorToast(ERROR_CODES.DASHBOARD_LOAD_FAILED, {
      titleCode: ERROR_CODES.ERROR_TITLE,
      id: error.digest ?? "categories-load-error",
    });
  }, [error.digest, showErrorToast]);

  return (
    <div className="mx-auto flex w-full max-w-lg items-center justify-center py-16">
      <Card className="w-full border-destructive/30 bg-card shadow-xs">
        <CardContent className="flex flex-col items-center gap-4 py-8 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-status-danger text-status-danger-foreground">
            <HiOutlineExclamationCircle className="size-5" />
          </span>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-foreground">
              {getError(ERROR_CODES.ERROR_TITLE)}
            </h2>
            <p className="text-sm text-muted-foreground">
              {getError(ERROR_CODES.DASHBOARD_LOAD_FAILED)}
            </p>
          </div>
          <Button variant="outline" onClick={reset}>
            <HiOutlineArrowPath className="size-4" />
            <span>{getError(ERROR_CODES.ACTION_RETRY)}</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
