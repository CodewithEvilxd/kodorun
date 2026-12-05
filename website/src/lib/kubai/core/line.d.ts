export type LineVariant = "outline" | "line-duo" | "fill" | "solid-tint";
export const LINE_VARIANTS: readonly ["outline", "line-duo", "fill", "solid-tint"];
export function line(name: string, def: unknown): {
  name: string;
  viewBox: string;
  style: "line";
  line: unknown;
  markup: string;
};
export function lineIconMarkup(
  icon: { markup: string; line: unknown },
  options?: { strokeWidth?: number; variant?: string }
): string;
