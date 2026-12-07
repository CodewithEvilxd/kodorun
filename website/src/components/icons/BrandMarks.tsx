import type { SVGProps } from "react";
import { useId } from "react";

type BrandProps = SVGProps<SVGSVGElement>;

export function ClaudeBrandIcon(props: BrandProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 1.8c.58 0 1.02.46.96 1.04l-.56 5.43 3.92-3.84a.96.96 0 1 1 1.34 1.38l-4 3.76 5.42-.48a.96.96 0 1 1 .16 1.9l-5.38.68 4.46 3.1a.96.96 0 1 1-1.1 1.58l-4.26-3.36 1.88 5.12a.96.96 0 1 1-1.8.66l-1.6-5.22-1.6 5.22a.96.96 0 1 1-1.8-.66l1.88-5.12-4.26 3.36a.96.96 0 1 1-1.1-1.58l4.46-3.1-5.38-.68a.96.96 0 1 1 .16-1.9l5.42.48-4-3.76A.96.96 0 1 1 7.68 4.4l3.92 3.84-.56-5.43A.96.96 0 0 1 12 1.8Z" />
    </svg>
  );
}

export function CodexBrandIcon(props: BrandProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9.25" />
      <path d="M9.75 9.25 7.25 12l2.5 2.75" />
      <path d="M14.25 9.25 16.75 12l-2.5 2.75" />
      <path d="m12.8 8.75-1.6 6.5" />
    </svg>
  );
}

export function OpenCodeBrandIcon(props: BrandProps) {
  return (
    <svg viewBox="0 0 512 512" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M320 224V352H192V224H320Z" opacity="0.24" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M384 416H128V96H384V416ZM320 160H192V352H320V160Z"
      />
    </svg>
  );
}

export function CursorBrandIcon(props: BrandProps) {
  return (
    <svg viewBox="0 0 466.73 532.09" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M457.43,125.94L244.42,2.96c-6.84-3.95-15.28-3.95-22.12,0L9.3,125.94c-5.75,3.32-9.3,9.46-9.3,16.11v247.99c0,6.65,3.55,12.79,9.3,16.11l213.01,122.98c6.84,3.95,15.28,3.95,22.12,0l213.01-122.98c5.75-3.32,9.3-9.46,9.3-16.11v-247.99c0-6.65-3.55-12.79-9.3-16.11h-.01ZM444.05,151.99l-205.63,356.16c-1.39,2.4-5.06,1.42-5.06-1.36v-233.21c0-4.66-2.49-8.97-6.53-11.31L24.87,145.67c-2.4-1.39-1.42-5.06,1.36-5.06h411.26c5.84,0,9.49,6.33,6.57,11.39h-.01Z" />
    </svg>
  );
}

export function GeminiBrandIcon(props: BrandProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2c.38 4.92 4.08 8.62 9 9-4.92.38-8.62 4.08-9 9-.38-4.92-4.08-8.62-9-9 4.92-.38 8.62-4.08 9-9Z" />
    </svg>
  );
}

export function AntigravityBrandIcon(props: BrandProps) {
  const uid = useId();
  const maskId = `${uid}-ag-mask`;

  return (
    <svg viewBox="0 0 16 15" fill="none" aria-hidden="true" {...props}>
      <mask id={maskId} style={{ maskType: "alpha" }} maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="15">
        <path
          d="M14.0777 13.984C14.945 14.6345 16.2458 14.2008 15.0533 13.0084C11.476 9.53949 12.2349 0 7.79033 0C3.34579 0 4.10461 9.53949 0.527295 13.0084C-0.773543 14.3092 0.635692 14.6345 1.50293 13.984C4.86344 11.7076 4.64663 7.69664 7.79033 7.69664C10.934 7.69664 10.7172 11.7076 14.0777 13.984Z"
          fill="black"
        />
      </mask>
      <g mask={`url(#${maskId})`}>
        <rect x="0" y="0" width="16" height="15" fill="#3186FF" />
        <circle cx="3" cy="2" r="5" fill="#FFE432" />
        <circle cx="14" cy="4" r="5" fill="#FC413D" />
        <circle cx="2" cy="11" r="6" fill="#00B95C" />
      </g>
    </svg>
  );
}

export function GitHubBrandIcon(props: BrandProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2C6.475 2 2 6.475 2 12a9.994 9.994 0 0 0 6.838 9.488c.5.087.687-.213.687-.476 0-.237-.013-1.024-.013-1.862-2.512.463-3.162-.612-3.362-1.175-.113-.288-.6-1.175-1.025-1.413-.35-.187-.85-.65-.013-.662.788-.013 1.35.725 1.538 1.025.9 1.512 2.337 1.087 2.912.825.088-.65.35-1.087.638-1.337-2.225-.25-4.55-1.113-4.55-4.938 0-1.088.387-1.987 1.025-2.688-.1-.25-.45-1.275.1-2.65 0 0 .837-.262 2.75 1.026a9.28 9.28 0 0 1 2.5-.338c.85 0 1.7.112 2.5.337 1.912-1.3 2.75-1.024 2.75-1.024.55 1.375.2 2.4.1 2.65.637.7 1.025 1.587 1.025 2.687 0 3.838-2.337 4.688-4.562 4.938.362.312.675.912.675 1.85 0 1.337-.013 2.412-.013 2.75 0 .262.188.574.688.474A10.016 10.016 0 0 0 22 12c0-5.525-4.475-10-10-10Z" />
    </svg>
  );
}

/**
 * Boxless high-contrast vector KodoRun leaping coding-fox logo.
 * Engineered with bold outer keylines for Day/Paper legibility and vivid
 * cobalt + snowy highlight silhouettes for Night/Obsidian visibility.
 */
export function KodoRunLogoMark({ className, ...props }: BrandProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `kr-logo-grad-${uid}`;
  const shadowId = `kr-logo-drop-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id={gradId} x1="16" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e7bff" />
          <stop offset="55%" stopColor="#0055ff" />
          <stop offset="100%" stopColor="#0039c2" />
        </linearGradient>
        <filter id={shadowId} x="-10%" y="-10%" width="125%" height="125%">
          <feDropShadow dx="0" dy="1.4" stdDeviation="1.4" floodColor="#091326" floodOpacity="0.18" />
        </filter>
      </defs>

      <g filter={`url(#${shadowId})`}>
        {/* Back ear */}
        <path
          d="M36.8 11.8 L43.4 4.8 C44.5 3.6 46.5 4.3 46.9 6 L48.2 14.8 Z"
          fill="#f1f5f9"
          stroke="#0f172a"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M40.2 10.4 L44.3 6.8 L45.3 13.3 Z"
          fill={`url(#${gradId})`}
        />

        {/* Dynamic bottom orbital speed swoosh */}
        <path
          d="M9.5 55.6 C25.5 56.5 40.5 53.2 49.4 44.6 C53.8 40.3 53.5 35.8 48.2 35.4 C45.2 35.2 43.4 36.7 42 38.6 C45 38.2 47.4 39.2 46.7 41.6 C44.8 47.4 29.8 52.8 9.5 55.6 Z"
          fill="#ffffff"
          stroke="#0f172a"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path
          d="M15.8 54.4 C30.5 53.2 42.6 49.2 46.7 42.3 C48 40.2 47 38.5 45 38.4 C48.4 37.8 50.6 39.8 48.4 43.2 C43.4 50.7 30.2 54 15.8 54.4 Z"
          fill={`url(#${gradId})`}
        />

        {/* Main leaping fox head, ear, fluffy tail, and rounded body */}
        <path
          d="M27.6 20.5 C26.6 15.2 27.8 9.4 30.7 6.8 C33 4.8 36.2 6.8 38.8 11.2 C43.2 12 46.8 14.3 49 17.5 C53 18.6 56.8 19.8 59.1 21.8 C60.7 23.2 60.4 26 57.9 27.7 C55.6 29.3 51.6 30.4 48 31.3 C48.2 34.4 45.7 37.9 43.6 39.8 C44.2 38.6 44.3 37.2 43.7 36 C42 39 39.4 43.6 34 46.8 C27.2 50.8 18.8 50.8 13.7 45.5 C9.4 41.1 8 34.8 9.2 28.5 C7.5 28.7 5.7 28.6 4.4 27.6 C7 22 12.6 17.4 18.7 17.7 C21.8 17.8 25 19 27.6 20.5 Z"
          fill="#ffffff"
          stroke="#0f172a"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Inner main ear accent */}
        <path
          d="M29.8 18.4 C29.3 14.2 30.5 10.6 32.3 9.7 C33.9 9 36 11.4 37.3 14.5 C34.8 16.5 32.2 17.8 29.8 18.4 Z"
          fill={`url(#${gradId})`}
        />

        {/* Tail upper dynamic flame curve */}
        <path
          d="M12.6 39 C11.8 32 15.6 24.4 22.8 22.6 C25.2 22 27.8 22.2 29.8 23 C24.2 24.8 18.6 28.8 15.6 35.8 L 14 33.4 L 12.6 39 Z"
          fill={`url(#${gradId})`}
        />

        {/* Happy curved coding eye */}
        <path
          d="M44.6 21.8 Q48.2 18.2 52 21.3"
          stroke="#0055ff"
          strokeWidth="3.1"
          strokeLinecap="round"
          fill="none"
        />

        {/* Vivid Cobalt belly shield with crisp >_ CLI prompt */}
        <path
          d="M17.8 42.6 C17.6 34.4 22.4 27.8 30.8 27.2 C38.5 26.6 42.4 29.6 42.1 34.8 C41.7 41.4 32.8 47.4 19.6 47.5 C18.3 46.2 17.9 44.5 17.8 42.6 Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M23.5 33.4 L28.4 37 L23.5 40.6"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="31.4"
          y1="40.8"
          x2="36.2"
          y2="40.8"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Geometric KodoPocket vector mark matching the snow-white & sapphire coding fox
 * peeking out of a stitched obsidian/cobalt terminal pocket sleeve with emerald live dot.
 */
export function KodoPocketLogoMark({ className, ...props }: BrandProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `kp-logo-grad-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id={gradId} x1="12" y1="28" x2="52" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e7bff" />
          <stop offset="55%" stopColor="#0055ff" />
          <stop offset="100%" stopColor="#0039c2" />
        </linearGradient>
      </defs>

      {/* Fox head, pointed ears & fluffy cheeks */}
      <path
        d="M17.5 31 L11.5 28 L14 25.2 L10.5 23 C13.2 17 14.5 9.2 18.6 6.2 C22.8 7.5 26 11 28.4 13.6 L30.8 11.4 L33.2 8.2 L35.2 12.2 L38 13 C40.5 10.6 43.4 7.5 47.4 6.2 C51.5 9.2 52.8 17 55.5 23 L52 25.2 L54.5 28 L48.5 31 Z"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Vivid cobalt inner ears */}
      <path d="M19.5 10.2 C17.5 14 17.4 19 19.8 21.8 C22.8 19.8 25.2 17.4 26.6 15.2 Z" fill={`url(#${gradId})`} />
      <path d="M46.5 10.2 C48.5 14 48.6 19 46.2 21.8 C43.2 19.8 40.8 17.4 39.4 15.2 Z" fill={`url(#${gradId})`} />

      {/* Happy curved cobalt eyes */}
      <path d="M21 22.8 Q24.5 19.2 28 22.8" stroke="#0055ff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M38 22.8 Q41.5 19.2 45 22.8" stroke="#0055ff" strokeWidth="2.4" strokeLinecap="round" fill="none" />

      {/* Dark nose */}
      <path d="M30 24.8 L36 24.8 C36 27 34.4 28.2 33 28.2 C31.6 28.2 30 27 30 24.8 Z" fill="#0f172a" />

      {/* Stitched cobalt + obsidian pocket shield */}
      <path
        d="M15 29.8 L51 29.8 L51 43.5 C51 47.2 37.5 54 33 55 C28.5 54 15 47.2 15 43.5 Z"
        fill={`url(#${gradId})`}
        stroke="#0f172a"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M17.8 33.4 L48.2 33.4 L48.2 42.8 C48.2 45.4 36.6 50.8 33 51.6 C29.4 50.8 17.8 45.4 17.8 42.8 Z"
        fill="#0b1120"
      />
      {/* Diagonal cobalt top cuff flap */}
      <path
        d="M15 29.8 L51 29.8 L51 33 L24.5 37.6 L15 33.5 Z"
        fill="#1e7bff"
        stroke="#0f172a"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* White paws gripping cuff */}
      <ellipse cx="24" cy="29.4" rx="4.4" ry="2.7" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
      <ellipse cx="42" cy="29.4" rx="4.4" ry="2.7" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />

      {/* >_ terminal glyph & emerald runtime live dot */}
      <path d="M27.2 39.8 L31.6 42.6 L27.2 45.4" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="33.4" y1="46" x2="38.6" y2="46" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="45.2" cy="36.8" r="2.1" fill="#10b981" />
    </svg>
  );
}
