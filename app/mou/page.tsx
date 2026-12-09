'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Building2, ExternalLink, Handshake, Search } from 'lucide-react';
import SiteShell from '@/components/public/SiteShell';
import { Badge, ButtonLink, EmptyState, Input } from '@/components/ui';
import { siteMou } from '@/lib/site-api';
import { DEFAULT_MOU_PARTNERS } from '@/lib/site-defaults';
import { MOU_CATEGORY_LABEL, type MouCategory, type SiteMouPartner } from '@/lib/site-types';

const TABS: { key: 'all' | MouCategory; label: string }[] = [
  { key: 'all', label: 'ทั้งหมด' },
  { key: 'company', label: 'สถานประกอบการ' },
  { key: 'institution', label: 'สถาบันการศึกษา' },
  { key: 'government', label: 'หน่วยงานภาครัฐ' },
];

export default function MouPage() {
  const [partners, setPartners] = useState<SiteMouPartner[]>(DEFAULT_MOU_PARTNERS);
  const [category, setCategory] = useState<'all' | MouCategory>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    siteMou
      .list({ activeOnly: true })
      .then(setPartners)
      .catch(() => setPartners(DEFAULT_MOU_PARTNERS));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return partners.filter((m) => {
      if (category !== 'all' && m.category !== category) return false;
      if (!q) return true;
      return m.name.toLowerCase().includes(q) || (m.description || '').toLowerCase().includes(q);
    });
  }, [partners, category, query]);

  return (
    <SiteShell>
      <section className="relative overflow-hidden bg-ink-950 py-14 text-white">
        <div className="bg-dots-dark pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-[320px] w-[320px] rounded-full bg-brand-600/20 blur-[100px]" />
        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="eyebrow !text-brand-400">MOU TRAINING &amp; COMPANY</div>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight !text-white sm:text-4xl">
            เครือข่ายความร่วมมือ MOU และสถานประกอบการ
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-ink-300 sm:text-base">
            สถานประกอบการ หน่วยงานภาครัฐ และสถาบันการศึกษาที่ร่วมลงนามความร่วมมือ (MOU) ด้านการฝึกอบรม ทวิภาคี และการทดสอบมาตรฐานฝีมือแรงงาน
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setCategory(t.key)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  category === t.key
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'border border-zinc-200 bg-surface text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="w-full sm:w-72">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาชื่อบริษัท / องค์กร…"
              leading={<Search className="h-4 w-4" />}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="card mt-8">
            <EmptyState
              icon={<Handshake className="h-5 w-5" />}
              title="ไม่พบข้อมูลองค์กรพันธมิตร"
              description="ลองเปลี่ยนตัวกรองหรือคำค้นหาใหม่"
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((m) => (
              <div
                key={m.id}
                className="card group flex flex-col justify-between p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
              >
                <div>
                  <div className="flex h-32 items-center justify-center rounded-xl bg-white p-4 ring-1 ring-zinc-100">
                    {m.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.logo_url}
                        alt={m.name}
                        className="max-h-24 max-w-full object-contain transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <Building2 className="h-10 w-10 text-zinc-300" />
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-1.5">
                    <Badge tone={m.category === 'company' ? 'red' : m.category === 'institution' ? 'blue' : 'green'}>
                      {MOU_CATEGORY_LABEL[m.category]}
                    </Badge>
                    {m.mou_year && <span className="text-[0.6875rem] text-zinc-400">MOU {m.mou_year}</span>}
                  </div>

                  <h2 className="mt-2.5 font-display text-base font-semibold text-zinc-950">{m.name}</h2>
                  {m.description && (
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-zinc-500">{m.description}</p>
                  )}
                </div>

                {m.website_url && (
                  <a
                    href={m.website_url.startsWith('http') ? m.website_url : `https://${m.website_url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
                  >
                    เยี่ยมชมเว็บไซต์
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}

        {/* CTA Banner for Companies */}
        <div className="mt-14 overflow-hidden rounded-2xl border border-zinc-200 bg-surface p-6 shadow-card sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="eyebrow !text-brand-600">PARTNER WITH TMRDA</div>
              <h3 className="mt-1 font-display text-xl font-semibold">
                สถานประกอบการที่สนใจจัดอบรมหรือทำความร่วมมือ MOU
              </h3>
              <p className="mt-1 text-sm text-zinc-500">
                ติดต่อศูนย์สอบวิทยาลัยเทคนิคสมุทรสาคร เพื่อวางแผนหลักสูตรฝึกอบรมและทดสอบมาตรฐานฝีมือแรงงานให้บุคลากรในองค์กร
              </p>
            </div>
            <ButtonLink href="/contact" variant="primary">
              ติดต่อประสานงาน MOU
            </ButtonLink>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
