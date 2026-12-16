import type { SVGProps } from "react";
import type { IconName } from "@/content/categories";

type P = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 24, ...rest }: P) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    "aria-hidden": true as const,
    focusable: "false" as const,
    ...rest,
  };
}

/** Wayfinding arrow: the site's only motif. */
export function ArrowIcon(props: P) {
  return (
    <svg {...base(props)} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="square">
      <path d="M3.5 12h15.5" />
      <path d="M13 5.5 19.5 12 13 18.5" strokeLinejoin="miter" />
    </svg>
  );
}

export function ArrowLeftIcon(props: P) {
  return (
    <svg {...base(props)} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="square">
      <path d="M20.5 12H5" />
      <path d="M11 5.5 4.5 12l6.5 6.5" strokeLinejoin="miter" />
    </svg>
  );
}

export function ArrowUpRightIcon(props: P) {
  return (
    <svg {...base(props)} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="square">
      <path d="M6.5 17.5 17 7" />
      <path d="M8.5 6.5H17.5V15.5" strokeLinejoin="miter" />
    </svg>
  );
}

/** Pictogram A: vehicle, front view. */
export function CarIcon(props: P) {
  return (
    <svg {...base(props)} fill="currentColor">
      <path
        fillRule="evenodd"
        d="M7 3.5h10a1.6 1.6 0 0 1 1.5 1.06L20.2 9.3l.9.5A1.6 1.6 0 0 1 22 11.2V17a1 1 0 0 1-1 1h-.8v1.7a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V18H7.8v1.7a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V18H3a1 1 0 0 1-1-1v-5.8a1.6 1.6 0 0 1 .9-1.44l.9-.46 1.7-4.74A1.6 1.6 0 0 1 7 3.5Zm.6 2.1L6.3 9.2h11.4l-1.3-3.6ZM6.6 11.9a1.55 1.55 0 1 0 0 3.1 1.55 1.55 0 0 0 0-3.1Zm10.8 0a1.55 1.55 0 1 0 0 3.1 1.55 1.55 0 0 0 0-3.1ZM9.6 13.2v1.5h4.8v-1.5Z"
      />
    </svg>
  );
}

function gearPath(): string {
  const cx = 12;
  const cy = 12;
  const teeth = 8;
  const rOuter = 10.2;
  const rRoot = 7.9;
  const pts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const angles: [number, number][] = [
      [a0 - step * 0.5 + step * 0.08, rRoot],
      [a0 - step * 0.22, rOuter],
      [a0 + step * 0.22, rOuter],
      [a0 + step * 0.5 - step * 0.08, rRoot],
    ];
    for (const [a, r] of angles) {
      pts.push(`${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`);
    }
  }
  const hole = 3.3;
  return `M${pts.join("L")}Z M${cx + hole} ${cy}a${hole} ${hole} 0 1 0 ${-hole * 2} 0a${hole} ${hole} 0 1 0 ${hole * 2} 0Z`;
}
const GEAR = gearPath();

/** Pictogram B: machine gear. */
export function GearIcon(props: P) {
  return (
    <svg {...base(props)} fill="currentColor">
      <path fillRule="evenodd" d={GEAR} />
    </svg>
  );
}

/** Pictogram C: steel I-beam. */
export function BeamIcon(props: P) {
  return (
    <svg {...base(props)} fill="currentColor">
      <path d="M3.5 3.5h17v3.6h-6.4v9.8h6.4v3.6h-17v-3.6h6.4V7.1H3.5Z" />
    </svg>
  );
}

/** Pictogram D: leaf. */
export function LeafIcon(props: P) {
  return (
    <svg {...base(props)} fill="currentColor">
      <path
        fillRule="evenodd"
        d="M20.6 3.2c.3 9.3-3.4 16.2-10.4 16.2-1.5 0-2.8-.3-3.9-.9l-2 2-1.4-1.4 2-2c-.6-1.1-.9-2.4-.9-3.8 0-6.7 5.7-10.1 16.6-10.1Zm-4.3 4.9L7.9 16.5l1 1 8.4-8.4Z"
      />
    </svg>
  );
}

export function PinIcon(props: P) {
  return (
    <svg {...base(props)} fill="currentColor">
      <path
        fillRule="evenodd"
        d="M12 2a7.5 7.5 0 0 1 7.5 7.5c0 5.3-6.2 11.6-7 12.4a.7.7 0 0 1-1 0c-.8-.8-7-7.1-7-12.4A7.5 7.5 0 0 1 12 2Zm0 4.6a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8Z"
      />
    </svg>
  );
}

export function MenuIcon(props: P) {
  return (
    <svg {...base(props)} fill="none" stroke="currentColor" strokeWidth={2.2}>
      <path d="M3.5 7h17M3.5 12h17M3.5 17h17" />
    </svg>
  );
}

export function CloseIcon(props: P) {
  return (
    <svg {...base(props)} fill="none" stroke="currentColor" strokeWidth={2.2}>
      <path d="m5.5 5.5 13 13M18.5 5.5l-13 13" />
    </svg>
  );
}

export function PauseIcon(props: P) {
  return (
    <svg {...base(props)} fill="currentColor">
      <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
    </svg>
  );
}

export function PlayIcon(props: P) {
  return (
    <svg {...base(props)} fill="currentColor">
      <path d="M8 5.2v13.6a.6.6 0 0 0 .9.5l10.4-6.8a.6.6 0 0 0 0-1L8.9 4.7a.6.6 0 0 0-.9.5Z" />
    </svg>
  );
}

export function CategoryIcon({ name, ...props }: P & { name: IconName }) {
  switch (name) {
    case "car":
      return <CarIcon {...props} />;
    case "gear":
      return <GearIcon {...props} />;
    case "beam":
      return <BeamIcon {...props} />;
    case "leaf":
      return <LeafIcon {...props} />;
  }
}
