import type { SVGProps } from 'react';

export interface BrandLogoProps extends SVGProps<SVGSVGElement> {
  /** Ukuran ikon (default 36px agar pas di navbar & footer) */
  size?: number;
}

/**
 * Logo utama KaryakuTools (Tactile K + Arrow Spark):
 * Kotak biru kobalt Soft Tactile Matte dengan huruf K berujung panah cepat & aksen hijau mint.
 */
export function BrandLogo({
  size = 36,
  className,
  ...rest
}: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      <rect x="7" y="7" width="52" height="52" rx="13" fill="#1E293B" />
      <rect
        x="4"
        y="4"
        width="52"
        height="52"
        rx="13"
        fill="#2563EB"
        stroke="#1E293B"
        strokeWidth="3"
      />
      <circle
        cx="47.5"
        cy="12.5"
        r="3.7"
        fill="#22C55E"
        stroke="#1E293B"
        strokeWidth="2.2"
      />
      <path
        d="M14.5 16H22.5V31.5L32.5 21.5H29V16H42.5V29.5H37V26L30.5 32.5L42 44H33.5L25.5 36L22.5 39V44H14.5V16Z"
        fill="#FFFFFF"
        stroke="#1E293B"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
