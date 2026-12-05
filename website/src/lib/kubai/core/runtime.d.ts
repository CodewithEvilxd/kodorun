export function animate(
  svg: SVGElement,
  icon: unknown,
  options?: { state?: Record<string, unknown>; variant?: string }
): {
  hover: (next: boolean, instant?: boolean) => void;
  state: (next: Record<string, unknown>, instant?: boolean) => void;
  destroy: () => void;
};

export function bindTrigger(
  target: Element,
  ctl: unknown,
  icon: unknown,
  onToggle?: (next: boolean) => void
): () => void;
