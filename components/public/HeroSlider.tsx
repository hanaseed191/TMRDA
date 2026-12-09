'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { SiteCover } from '@/lib/site-types';

export default function HeroSlider({
  covers,
  secondaryAction,
}: {
  covers: SiteCover[];
  secondaryAction?: { label: string; href: string };
}) {
  const activeCovers = covers.length > 0 ? covers : [];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (index >= activeCovers.length) setIndex(0);
  }, [activeCovers.length, index]);

  useEffect(() => {
    if (activeCovers.length <= 1 || paused) return;
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % activeCovers.length);
    }, 6500);
    return () => clearInterval(t);
  }, [activeCovers.length, paused]);

  if (activeCovers.length === 0) return null;
  const current = activeCovers[index] || activeCovers[0];

  const prev = () => setIndex((i) => (i - 1 + activeCovers.length) % activeCovers.length);
  const next = () => setIndex((i) => (i + 1) % activeCovers.length);

  return (
    <section
      className="relative h-[440px] w-full overflow-hidden bg-ink-950 text-white sm:h-[500px] lg:h-[540px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Full-bleed edge-to-edge cover images */}
      {activeCovers.map((c, i) => (
        <div
          key={c.id}
          className={cn(
            'absolute inset-0 transition-opacity duration-700',
            i === index ? 'opacity-100' : 'pointer-events-none opacity-0'
          )}
        >
          {c.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.image_url} alt={c.title} className="h-full w-full object-cover" />
          )}
        </div>
      ))}

      {/* Clean editorial gradient scrim for legibility */}
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950/90 via-ink-950/65 to-ink-950/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-transparent to-ink-950/20" />

      {/* Content */}
      <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-end px-4 pb-10 sm:px-6 sm:pb-12 lg:px-10 lg:pb-14">
        <div key={current.id} className="max-w-3xl animate-fade-up space-y-4">
          {current.badge && (
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-brand-300">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              {current.badge}
            </div>
          )}

          <h1 className="font-display text-2xl font-semibold leading-[1.2] tracking-tight !text-white sm:text-4xl lg:text-[2.75rem]">
            {current.title}
          </h1>

          {current.subtitle && (
            <p className="max-w-2xl text-sm leading-relaxed text-ink-200 sm:text-base">
              {current.subtitle}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {current.cta_label && current.cta_href && (
              <Link
                href={current.cta_href}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-medium text-white shadow-sm transition hover:bg-brand-500"
              >
                {current.cta_label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            {secondaryAction && (
              <Link
                href={secondaryAction.href}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/25 bg-black/25 px-5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                {secondaryAction.label}
              </Link>
            )}
          </div>
        </div>

        {/* Slide navigation controls */}
        {activeCovers.length > 1 && (
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/15 pt-4">
            <div className="flex items-center gap-2">
              {activeCovers.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={cn(
                    'h-1.5 rounded-full transition-all',
                    i === index ? 'w-9 bg-brand-500' : 'w-2.5 bg-white/35 hover:bg-white/60'
                  )}
                  aria-label={`ภาพปกที่ ${i + 1}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="mr-2 text-xs text-ink-300 tabular">
                {index + 1} / {activeCovers.length}
              </span>
              <button
                type="button"
                onClick={prev}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-black/25 text-white transition hover:bg-white/15"
                aria-label="ภาพปกก่อนหน้า"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={next}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-black/25 text-white transition hover:bg-white/15"
                aria-label="ภาพปกถัดไป"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
