import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ActivityCategory } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const CATEGORY_CONFIG: Record<
  ActivityCategory,
  { label: string; color: string; dot: string }
> = {
  transport:     { label: "Transporte",   color: "bg-blue-100 text-blue-800",   dot: "#185FA5" },
  accommodation: { label: "Hospedagem",   color: "bg-teal-100 text-teal-900",   dot: "#0F6E56" },
  sightseeing:   { label: "Passeio",      color: "bg-blue-100 text-blue-800",   dot: "#185FA5" },
  food:          { label: "Refeição",     color: "bg-amber-100 text-amber-800", dot: "#854F0B" },
  other:         { label: "Outro",        color: "bg-gray-100 text-gray-700",   dot: "#888780" },
};

export function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year?.slice(2)}`;
}

export function totalActivities(days: { activities: unknown[] }[]): number {
  return days.reduce((acc, d) => acc + d.activities.length, 0);
}
