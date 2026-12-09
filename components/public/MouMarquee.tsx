'use client';

import React from 'react';
import Link from 'next/link';
import { Building2 } from 'lucide-react';
import type { SiteMouPartner } from '@/lib/site-types';

/**
 * Infinite smooth left-to-right logo strip for MOU Training & Company partners.
 * Pauses smoothly on hover.
 */
export default function MouMarquee({ partners }: { partners: SiteMouPartner[] }) {
  if (partners.length === 0) return null;

  // Duplicate list twice so -50% -> 0% loops seamlessly with zero jump
  const track = [...partners, ...partners];

  return (
    <div className="marquee-wrap relative overflow-hidden py-3">
      {/* Subtle edge fade masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-surface to-transparent sm:w-28" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-surface to-transparent sm:w-28" />

      <div className="animate-marquee-ltr flex items-center gap-5">
        {track.map((partner, idx) => (
          <Link
            key={`${partner.id}-${idx}`}
            href="/mou"
            className="group flex w-[188px] shrink-0 flex-col items-center rounded-xl border border-zinc-200/80 bg-white px-4 py-3.5 transition hover:border-brand-300 hover:shadow-card sm:w-[210px]"
            title={partner.name}
          >
            <div className="flex h-16 w-full items-center justify-center">
              {partner.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={partner.logo_url}
                  alt={partner.name}
                  className="max-h-14 max-w-[140px] object-contain transition duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              ) : (
                <Building2 className="h-8 w-8 text-zinc-300" />
              )}
            </div>
            <span className="mt-2.5 line-clamp-1 text-xs font-medium text-zinc-700 group-hover:text-brand-600">
              {partner.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
