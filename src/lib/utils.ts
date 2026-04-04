import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Day } from "@/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const CATEGORY_CONFIG = {
  transport:     { label: "Transporte",    color: "bg-blue-50 text-blue-700",   dot: "#3B82F6" },
  accommodation: { label: "Hospedagem",    color: "bg-purple-50 text-purple-700", dot: "#8B5CF6" },
  sightseeing:   { label: "Turismo",       color: "bg-teal-50 text-teal-700",   dot: "#0F6E56" },
  food:          { label: "Alimentação",   color: "bg-orange-50 text-orange-700", dot: "#F97316" },
  other:         { label: "Outro",         color: "bg-gray-100 text-gray-600",  dot: "#9CA3AF" },
} as const

export function formatDate(date: string): string {
  const [year, month, day] = date.split("-")
  return `${day}/${month}/${String(year).slice(2)}`
}

export function totalActivities(days: Day[]): number {
  return days.reduce((sum, d) => sum + d.activities.length, 0)
}
