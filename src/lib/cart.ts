export const CART_STORAGE_KEY = "brisk-cart";

export interface CartLine {
  id: string;
  label: string;
  priceCents: number;
  kind: "single" | "pack";
}

export function loadCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartLine =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as CartLine).id === "string" &&
        typeof (item as CartLine).label === "string" &&
        typeof (item as CartLine).priceCents === "number" &&
        Number.isInteger((item as CartLine).priceCents) &&
        ((item as CartLine).kind === "single" || (item as CartLine).kind === "pack")
    );
  } catch {
    return [];
  }
}

export function saveCart(lines: readonly CartLine[]): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
}

export function createCartLineId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getCartTotalCents(lines: readonly CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.priceCents, 0);
}

