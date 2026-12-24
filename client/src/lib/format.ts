import { adminConfig } from "@/config/admin";

export function formatPaiseToCurrency(
  paise: number,
  locale: string = adminConfig.locale,
  currency: string = adminConfig.currency,
): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(rupees);
}

export function formatCompactPaiseToCurrency(
  paise: number,
  locale: string = adminConfig.locale,
  currency: string = adminConfig.currency,
): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(rupees);
}

export function formatNumber(
  value: number,
  locale: string = adminConfig.locale,
): string {
  return new Intl.NumberFormat(locale).format(value);
}

export function formatShortDate(
  isoDate: string,
  locale: string = adminConfig.locale,
  timeZone: string = adminConfig.timeZone,
): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone,
  }).format(new Date(isoDate));
}

export function formatPercentChange(delta: number): string {
  const sign = delta > 0 ? "+" : "";
  return `${sign}${delta}%`;
}
