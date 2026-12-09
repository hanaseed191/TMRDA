import { cn } from '@/lib/cn';

export function BrandMark({
  className,
  dark,
  src = '/logo.jpeg',
}: {
  className?: string;
  dark?: boolean;
  src?: string;
}) {
  return (
    <span
      className={cn(
        'relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 shadow-card ring-1',
        dark ? 'ring-white/15' : 'ring-zinc-200/80',
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="TMRDA Logo" className="h-full w-full object-contain" />
    </span>
  );
}

export function Brand({
  dark,
  subtitle = true,
  className,
  logoSrc,
}: {
  dark?: boolean;
  subtitle?: boolean;
  className?: string;
  logoSrc?: string;
}) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <BrandMark dark={dark} src={logoSrc || '/logo.jpeg'} />
      <span className="leading-none">
        <span
          className={cn(
            'block font-display text-[1.125rem] font-bold tracking-tight',
            dark ? 'text-brand-400' : 'text-brand-600'
          )}
        >
          TMRDA
        </span>
        {subtitle && (
          <span className={cn('mt-1 block text-[0.6875rem]', dark ? 'text-zinc-400' : 'text-zinc-500')}>
            Training &amp; Skill Standard Platform
          </span>
        )}
      </span>
    </span>
  );
}
