'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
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
      className="relative overflow-hidden bg-ink-950 text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background Cover Image */}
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
            <img
              src={c.image_url}
              alt={c.title}
              className="h-full w-full scale-[1.01] object-cover opacity-35"
            />
          )}
        </div>
      ))}

      {/* TMRDA signature dark gradient + dots + red radial glow */}
      <div className="bg-dots-dark absolute inset-0 opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/90 to-ink-950/55" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/40" />
      <div className="pointer-events-none absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-brand-600/25 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 right-0 h-[360px] w-[360px] rounded-full bg-brand-500/15 blur-[120px]" />

      {/* Content */}
      <div className="relative mx-auto max-w-[1280px] px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div key={current.id} className="animate-fade-up space-y-6">
            {current.badge && (
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand-300 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-brand-400" />
                {current.badge}
              </div>
            )}

            <h1 className="font-display text-3xl font-semibold leading-[1.18] tracking-tight !text-white sm:text-4xl lg:text-[2.85rem]">
              {current.title}
            </h1>

            {current.subtitle && (
              <p className="max-w-2xl text-base leading-relaxed text-ink-300 sm:text-lg">
                {current.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {current.cta_label && current.cta_href && (
                <Link
                  href={current.cta_href}
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-600 px-6 text-[0.9375rem] font-medium text-white shadow-[0_8px_24px_-6px_rgb(220_38_38/0.6)] transition hover:bg-brand-500 active:scale-[0.98]"
                >
                  {current.cta_label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              {secondaryAction && (
                <Link
                  href={secondaryAction.href}
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 text-[0.9375rem] font-medium text-white backdrop-blur-sm transition hover:bg-white/15"
                >
                  {secondaryAction.label}
                </Link>
              )}
            </div>
          </div>

          {/* Right featured visual frame */}
          <div className="hidden lg:block">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-2.5 shadow-pop backdrop-blur-sm">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-ink-900">
                {current.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={current.image_url}
                    alt={current.title}
                    className="h-full w-full object-cover transition duration-700"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-ink-500">TMRDA</div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5">
                  <div className="text-[0.6875rem] font-semibold uppercase tracking-widest text-brand-300">
                    {String(index + 1).padStart(2, '0')} / {String(activeCovers.length).padStart(2, '0')}
                  </div>
                  <div className="mt-1 line-clamp-1 font-display text-sm font-medium text-white">
                    {current.title}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Slider controls */}
        {activeCovers.length > 1 && (
          <div className="mt-10 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
            <div className="flex items-center gap-2">
              {activeCovers.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={cn(
                    'h-2 rounded-full transition-all',
                    i === index ? 'w-8 bg-brand-500' : 'w-2 bg-white/25 hover:bg-white/50'
                  )}
                  aria-label={`ภาพปกที่ ${i + 1}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-white transition hover:bg-white/15"
                aria-label="ภาพปกก่อนหน้า"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={next}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-white transition hover:bg-white/15"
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
