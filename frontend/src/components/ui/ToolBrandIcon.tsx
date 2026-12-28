import type { SVGProps } from 'react';

export interface ToolBrandIconProps extends SVGProps<SVGSVGElement> {
  toolId: string;
}

/**
 * Ikon autentik untuk setiap alat KaryakuTools:
 * YouTube, TikTok (dual-tone resmi), dan CapCut (ikon silang pita resmi) memakai SVG langsung,
 * sementara alat utilitas lain memakai vektor tajam yang seragam.
 */
export function ToolBrandIcon({
  toolId,
  className = 'w-6 h-6',
  ...rest
}: ToolBrandIconProps) {
  switch (toolId) {
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...rest}>
          <path
            d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58Z"
            fill="#FF0000"
          />
          <path d="M9.75 15.02 15.5 12l-5.75-3.02v6.04Z" fill="#FFFFFF" />
        </svg>
      );

    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...rest}>
          {/* Aksen cyan kiri */}
          <path
            d="M15.8 3h-2.55v11.6a2.85 2.85 0 1 1-2.05-2.73V9.22a5.45 5.45 0 1 0 4.6 5.38V8.75a7.2 7.2 0 0 0 4.2 1.35V7.55A4.65 4.65 0 0 1 15.8 3Z"
            fill="#25F4EE"
            transform="translate(-0.7 -0.6)"
          />
          {/* Aksen merah-pink kanan */}
          <path
            d="M15.8 3h-2.55v11.6a2.85 2.85 0 1 1-2.05-2.73V9.22a5.45 5.45 0 1 0 4.6 5.38V8.75a7.2 7.2 0 0 0 4.2 1.35V7.55A4.65 4.65 0 0 1 15.8 3Z"
            fill="#FE2C55"
            transform="translate(0.7 0.6)"
          />
          {/* Inti putih */}
          <path
            d="M15.8 3h-2.55v11.6a2.85 2.85 0 1 1-2.05-2.73V9.22a5.45 5.45 0 1 0 4.6 5.38V8.75a7.2 7.2 0 0 0 4.2 1.35V7.55A4.65 4.65 0 0 1 15.8 3Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'capcut':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...rest}>
          {/* Ikon resmi CapCut: dua pita diagonal bersilang membentuk bingkai video */}
          <path
            d="M4.5 7.2c0-.94.76-1.7 1.7-1.7h5.6l8.2 4.9v2.2l-13.8-8.1"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 16.8c0 .94.76 1.7 1.7 1.7h5.6l8.2-4.9v-2.2l-13.8 8.1"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 7.2v9.6"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'short-url':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...rest}>
          <path
            d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'remove-bg':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...rest}>
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="3.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="3 2.5"
          />
          <circle cx="9.5" cy="9.5" r="2.2" fill="currentColor" />
          <path
            d="M5.5 18.5 11 13l3.2 3.2 2.3-2.3 2 2.1"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'video-to-mp3':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...rest}>
          <path
            d="M9 18V5l12-2v13"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="18" cy="16" r="3" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      );

    case 'upscale':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...rest}>
          <path
            d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'qr-code':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...rest}>
          <rect x="3" y="3" width="7" height="7" rx="1.2" stroke="currentColor" strokeWidth="2.1" />
          <rect x="14" y="3" width="7" height="7" rx="1.2" stroke="currentColor" strokeWidth="2.1" />
          <rect x="3" y="14" width="7" height="7" rx="1.2" stroke="currentColor" strokeWidth="2.1" />
          <path
            d="M14 14h3v3h-3v-3Zm4 4h3v3h-3v-3Zm0-4h3v2h-3v-2Zm-4 5h2v2h-2v-2Z"
            fill="currentColor"
          />
        </svg>
      );

    case 'password':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...rest}>
          <circle cx="8" cy="15" r="4.5" stroke="currentColor" strokeWidth="2.2" />
          <path
            d="m11.5 11.5 8-8M16.5 6.5l2.5 2.5M14 9l2 2"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
