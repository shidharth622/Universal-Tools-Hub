import { useEffect, useMemo, useState } from 'react';
import { brandAssets, getLogo, getLogoAlt, getLogoFallbackText, type LogoTheme, type LogoVariant } from '../../config/brandAssets';
import { useApp } from '../../context/AppContext';

type LogoSize = 'sm' | 'md' | 'lg' | 'xl';

type BrandLogoProps = {
  variant?: LogoVariant;
  theme?: LogoTheme;
  size?: LogoSize;
  className?: string;
  textClassName?: string;
  alt?: string;
  showText?: boolean;
  href?: string;
};

const sizeMap: Record<LogoSize, { mark: string; text: string; subText: string }> = {
  sm: { mark: 'h-8 w-8', text: 'text-sm', subText: 'text-[9px]' },
  md: { mark: 'h-9 w-9', text: 'text-sm', subText: 'text-[10px]' },
  lg: { mark: 'h-12 w-12', text: 'text-lg', subText: 'text-[11px]' },
  xl: { mark: 'h-16 w-16', text: 'text-xl', subText: 'text-xs' },
};

function splitSiteName() {
  const parts = brandAssets.siteName.split(' ');
  if (parts.length <= 2) return [brandAssets.siteName, ''];
  return [parts.slice(0, -2).join(' '), parts.slice(-2).join(' ')];
}

export default function BrandLogo({
  variant = 'main',
  theme = 'auto',
  size = 'md',
  className = '',
  textClassName = '',
  alt,
  showText = true,
  href,
}: BrandLogoProps) {
  const { darkMode } = useApp();
  const resolvedTheme: Exclude<LogoTheme, 'auto'> = theme === 'auto' ? (darkMode ? 'dark' : 'light') : theme;
  const logoSrc = getLogo(variant, resolvedTheme);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const altText = alt || getLogoAlt(variant);
  const fallbackText = getLogoFallbackText(variant);
  const sizes = sizeMap[size];
  const [primaryName, secondaryName] = useMemo(splitSiteName, []);

  useEffect(() => {
    setFailedSrc(null);
  }, [logoSrc]);

  const canUseImage = Boolean(logoSrc && failedSrc !== logoSrc);
  const compactAssistant = variant === 'assistant-kartik' || variant === 'assistant-krishna';
  const rootClasses = `inline-flex min-w-0 items-center gap-2 ${className}`.trim();
  const markClasses = `${sizes.mark} shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-slate-950 via-blue-700 to-cyan-400 shadow-lg`;

  const mark = (
    <span className={`${markClasses} flex items-center justify-center`} aria-hidden={showText ? 'true' : undefined}>
      {canUseImage ? (
        <img
          src={logoSrc || undefined}
          alt={showText ? '' : altText}
          className="h-full w-full object-contain"
          loading="eager"
          decoding="async"
          onError={() => setFailedSrc(logoSrc || null)}
        />
      ) : (
        <span className="px-1 text-center text-xs font-black leading-none text-white sm:text-sm">{fallbackText}</span>
      )}
    </span>
  );

  const label = showText && !compactAssistant && (
    <span className={`min-w-0 text-left ${textClassName}`.trim()}>
      <span className={`block truncate font-black leading-none ${sizes.text} ${darkMode ? 'text-white' : 'text-slate-950'}`}>
        {variant === 'header' && primaryName ? primaryName : brandAssets.siteName}
      </span>
      {variant === 'header' && secondaryName && (
        <span className={`block truncate font-bold uppercase leading-none ${sizes.subText} ${darkMode ? 'text-cyan-300' : 'text-blue-600'}`}>
          {secondaryName}
        </span>
      )}
    </span>
  );

  const content = (
    <span className={rootClasses} aria-label={altText}>
      {mark}
      {label}
    </span>
  );

  if (href) {
    return (
      <a href={href} className={rootClasses} aria-label={altText}>
        {mark}
        {label}
      </a>
    );
  }

  return content;
}
