import Link from "next/link";

type HadirlyLogoProps = {
  href?: string;
  compact?: boolean;
  className?: string;
};

function LogoContent({ compact = false }: { compact?: boolean }) {
  return (
    <>
      <span className="hadirly-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" role="img">
          <defs>
            <linearGradient id="hadirlyGradient" x1="8" y1="6" x2="42" y2="44">
              <stop stopColor="#0f7c8f" />
              <stop offset="1" stopColor="#095a6a" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="12" />
          <path d="M15 14v20M33 14v20M16 24h16" />
          <path d="M20 31l4 4 8-9" />
          <circle cx="34" cy="13" r="4" />
        </svg>
      </span>
      {!compact ? <span className="hadirly-wordmark">Hadirly</span> : null}
    </>
  );
}

export function HadirlyLogo({ href, compact = false, className = "" }: HadirlyLogoProps) {
  const classes = `brand hadirly-logo ${className}`.trim();

  if (href) {
    return (
      <Link href={href} className={classes} aria-label="Hadirly">
        <LogoContent compact={compact} />
      </Link>
    );
  }

  return (
    <div className={classes} aria-label="Hadirly">
      <LogoContent compact={compact} />
    </div>
  );
}
