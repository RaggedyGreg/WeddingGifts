import type { LanguageIndex } from "@/types/registry";

export function formatMoney(amount: number, language: LanguageIndex) {
  return new Intl.NumberFormat(language === 0 ? "es-AR" : "en", {
    style: "currency",
    currency: (import.meta.env.VITE_DEFAULT_CURRENCY as string | undefined)?.trim() || "ARS",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatAvailability(
  quantity: number,
  translate: (spanish: string, english: string) => string,
) {
  if (quantity < 0) return translate("Disponible", "Available");
  if (quantity === 0) return translate("Agotado", "Sold out");
  return translate(`Quedan ${quantity} disponibles`, `Only ${quantity} remaining`);
}
