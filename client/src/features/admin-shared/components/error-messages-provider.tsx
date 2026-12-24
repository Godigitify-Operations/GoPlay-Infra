"use client";

import { createContext, useCallback, useContext } from "react";
import { toast } from "sonner";

import { resolveErrorMessage, type ErrorCode } from "@/lib/errors";

const ErrorMessagesContext = createContext<Record<string, string>>({});

interface ErrorMessagesProviderProps {
  messages: Record<string, string>;
  children: React.ReactNode;
}

export function ErrorMessagesProvider({
  messages,
  children,
}: ErrorMessagesProviderProps) {
  return (
    <ErrorMessagesContext.Provider value={messages}>
      {children}
    </ErrorMessagesContext.Provider>
  );
}

export function useErrorMessage() {
  const messages = useContext(ErrorMessagesContext);
  return useCallback(
    (code: ErrorCode) => resolveErrorMessage(messages, code),
    [messages],
  );
}

export function useErrorToast() {
  const getError = useErrorMessage();
  return useCallback(
    (
      code: ErrorCode,
      options?: { titleCode?: ErrorCode; id?: string | number },
    ) => {
      const message = getError(code);
      if (options?.titleCode) {
        toast.error(getError(options.titleCode), {
          id: options.id,
          description: message,
        });
        return;
      }
      toast.error(message, { id: options?.id });
    },
    [getError],
  );
}
