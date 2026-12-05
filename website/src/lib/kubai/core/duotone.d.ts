export function duoMarkup(def: unknown): string;
export function duo(
  name: string,
  markup: string,
  moves: unknown,
  ms?: number,
  tone?: unknown
): {
  name: string;
  viewBox: string;
  style: "duotone";
  markup: string;
  moves: unknown;
};
