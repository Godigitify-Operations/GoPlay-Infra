import "server-only";

import { readFileSync } from "node:fs";
import path from "node:path";

import { resolveErrorMessage, type ErrorCode } from "@/lib/errors";

export type {
  ErrorCode,
  ErrorNumericCode,
  ErrorResourceCode,
} from "@/lib/errors";
export { ERROR_CODES } from "@/lib/errors";

const RESX_RELATIVE_PATH = path.join("src", "content", "en", "error.resx");

const XML_ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
};

function decodeXmlEntities(value: string): string {
  return value.replace(
    /&(amp|lt|gt|quot|apos);/g,
    (match) => XML_ENTITIES[match] ?? match,
  );
}

let cachedMessages: Record<string, string> | null = null;

function parseResx(xml: string): Record<string, string> {
  const result: Record<string, string> = {};
  const dataPattern =
    /<data\s+name="([^"]+)"[^>]*>[\s\S]*?<value>([\s\S]*?)<\/value>[\s\S]*?<\/data>/g;

  for (const match of xml.matchAll(dataPattern)) {
    const key = match[1]?.trim();
    const rawValue = match[2]?.trim() ?? "";
    if (key) {
      result[key] = decodeXmlEntities(rawValue);
    }
  }

  return result;
}

export function getErrorMessages(): Record<string, string> {
  if (cachedMessages && process.env.NODE_ENV === "production") {
    return cachedMessages;
  }

  const filePath = path.join(process.cwd(), RESX_RELATIVE_PATH);
  const xml = readFileSync(filePath, "utf8");
  cachedMessages = parseResx(xml);
  return cachedMessages;
}

export function getErrorMessage(code: ErrorCode): string {
  const messages = getErrorMessages();
  return resolveErrorMessage(messages, code);
}
