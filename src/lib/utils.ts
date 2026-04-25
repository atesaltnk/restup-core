import { clsx, type ClassValue } from "clsx";
import { format, formatDistanceToNowStrict, isValid } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  value: number,
  currency: string = "USD",
  locale: string = "en-US",
) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDateLabel(
  value: Date | string,
  pattern: string = "MMM d, yyyy",
) {
  const date = value instanceof Date ? value : new Date(value);
  return isValid(date) ? format(date, pattern) : "Pending";
}

export function formatDateTimeLabel(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);
  return isValid(date) ? format(date, "MMM d, yyyy • h:mm a") : "Pending";
}

export function formatRelativeTime(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);
  return isValid(date)
    ? formatDistanceToNowStrict(date, { addSuffix: true })
    : "Pending";
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function sumBy<T>(items: T[], mapper: (item: T) => number) {
  return items.reduce((total, item) => total + mapper(item), 0);
}

export function toTitleCase(value: string) {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
