'use client';

import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Compass,
  Globe,
  History,
  Mail,
  MapPin,
  Phone,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import SiteShell from '@/components/public/SiteShell';
import { Badge, ButtonLink, Card, CardHeader } from '@/components/ui';
import { siteSettings } from '@/lib/site-api';
import { DEFAULT_INSTITUTION_PROFILE } from '@/lib/site-defaults';
import type { InstitutionProfile } from '@/lib/site-types';

export default function AboutPage() {
  const [profile, setProfile] = useState<InstitutionProfile>(DEFAULT_INSTITUTION_PROFILE);

  useEffect(() => {
    siteSettings
      .get()
      .then(setProfile)
      .catch(() => setProfile(DEFAULT_INSTITUTION_PROFILE));
  }, []);

  return (
    <SiteShell profile={profile}>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-950 py-14 text-white">
        <div className="bg-dots-dark pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-[340px] w-[340px] rounded-full bg-brand-600/20 blur-[100px]" />
        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="eyebrow !text-brand-400">INSTITUTION PROFILE</div>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight !text-white sm:text-4xl">
            ข้อมูลเกี่ยวกับสถานศึกษาและศูนย์ทดสอบ
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-ink-300 sm:text-base">
            {profile.site_subtitle}
          </p>

          {/* Quick Jump Pills */}
          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { href: '#center', label: 'เกี่ยวกับศูนย์ทดสอบ', icon: ShieldCheck },
              { href: '#institution', label: 'ข้อมูลสถานศึกษา', icon: Building2 },
              { href: '#history', label: 'ประวัติการจัดการศึกษา', icon: History },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white transition hover:bg-white/15"
              >
                <item.icon className="h-3.5 w-3.5 text-brand-400" />
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* 1. เกี่ยวกับศูนย์ทดสอบ */}
        <section id="center" className="scroll-mt-24">
          <Card className="overflow-hidden">
            <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
              <div className="p-6 sm:p-8 lg:p-10">
                <Badge tone="red" dot>
                  เกี่ยวกับศูนย์ทดสอบ
                </Badge>
                <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                  {profile.about_center_title}
                </h2>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-zinc-600 sm:text-[0.96875rem]">
                  {profile.about_center_body}
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {profile.about_center_highlights.map((h, i) => (
                    <div key={i} className="flex items-start gap-2.5 rounded-xl border border-zinc-100 bg-canvas/70 p-3.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                      <span className="text-sm text-zinc-700">{h}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <ButtonLink href="/training" variant="primary">
                    ดูหัวข้ออบรม
                  </ButtonLink>
                  <ButtonLink href="/knowledge" variant="outline">
                    คลังความรู้ PDF
                  </ButtonLink>
                </div>
              </div>

              <div className="relative min-h-[260px] bg-ink-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.campus_image_url || '/site/campus.jpg'}
                  alt={profile.institution_name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </Card>
        </section>

        {/* 2. ข้อมูลสถานศึกษา */}
        <section id="institution" className="scroll-mt-24 space-y-6">
          <div>
            <div className="eyebrow !text-brand-600">GENERAL INFORMATION</div>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">
              ข้อมูลสถานศึกษา · {profile.institution_name}
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="ที่ตั้งและข้อมูลการติดต่อ"
                description="ข้อมูลพื้นฐานของสถานศึกษา"
                icon={<Building2 className="h-4 w-4" />}
              />
              <div className="divide-y divide-zinc-100 px-6 py-2 text-sm">
                <div className="flex items-start gap-3 py-3.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  <div>
                    <div className="text-xs text-zinc-400">สถานที่ตั้ง</div>
                    <div className="mt-0.5 font-medium text-zinc-900">{profile.address}</div>
                  </div>
                </div>
                <div className="grid gap-3 py-3.5 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    <div>
                      <div className="text-xs text-zinc-400">โทรศัพท์</div>
                      <div className="mt-0.5 font-medium text-zinc-900">{profile.phone}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Printer className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    <div>
                      <div className="text-xs text-zinc-400">โทรสาร</div>
                      <div className="mt-0.5 font-medium text-zinc-900">{profile.fax}</div>
                    </div>
                  </div>
                </div>
                <div className="grid gap-3 py-3.5 sm:grid-cols-2">
                  <div className="flex items-start gap-3">
                    <Globe className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    <div>
                      <div className="text-xs text-zinc-400">เว็บไซต์</div>
                      <a
                        href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-0.5 block font-medium text-brand-600 hover:underline"
                      >
                        {profile.website.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    <div>
                      <div className="text-xs text-zinc-400">อีเมล</div>
                      <div className="mt-0.5 font-medium text-zinc-900">{profile.email}</div>
                    </div>
                  </div>
                </div>
                <div className="py-3.5">
                  <div className="text-xs text-zinc-400">เนื้อที่และระยะทาง</div>
                  <div className="mt-0.5 font-medium text-zinc-900">เนื้อที่ {profile.area_size}</div>
                  <div className="mt-0.5 text-zinc-600">{profile.distance_info}</div>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader
                title="อาณาเขตติดต่อและพื้นที่แห่งที่ 2"
                description="ข้อมูลภูมิศาสตร์ของวิทยาลัย"
                icon={<Compass className="h-4 w-4" />}
              />
              <div className="space-y-4 p-6">
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { dir: 'ทิศเหนือ', val: profile.boundaries.north },
                    { dir: 'ทิศใต้', val: profile.boundaries.south },
                    { dir: 'ทิศตะวันออก', val: profile.boundaries.east },
                    { dir: 'ทิศตะวันตก', val: profile.boundaries.west },
                  ].map((b) => (
                    <div key={b.dir} className="rounded-xl border border-zinc-100 bg-canvas/70 p-3.5">
                      <div className="text-xs font-semibold text-brand-600">{b.dir}</div>
                      <div className="mt-1 text-sm text-zinc-700">{b.val}</div>
                    </div>
                  ))}
                </div>

                {profile.campus2_info && (
                  <div className="rounded-xl border border-amber-200/70 bg-amber-50/60 p-4">
                    <div className="text-xs font-semibold text-amber-800">สถานที่ตั้งวิทยาลัยแห่งที่ 2</div>
                    <p className="mt-1 text-sm leading-relaxed text-amber-950">{profile.campus2_info}</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </section>

        {/* 3. ประวัติการจัดการศึกษา (Timeline) */}
        <section id="history" className="scroll-mt-24 space-y-6">
          <div>
            <div className="eyebrow !text-brand-600">EDUCATION HISTORY TIMELINE</div>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">
              ประวัติการจัดการศึกษา
            </h2>
            <p className="mt-2 max-w-4xl text-sm leading-relaxed text-zinc-600 sm:text-[0.9375rem]">
              {profile.history_intro}
            </p>
          </div>

          <Card className="p-6 sm:p-8">
            <ol className="relative space-y-6 border-l-2 border-zinc-200 pl-6">
              {profile.history_milestones.map((m, idx) => (
                <li key={idx} className="relative">
                  <span className="absolute -left-[31px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-brand-600 ring-4 ring-surface" />
                  <div className="inline-flex rounded-full bg-brand-50 px-3 py-0.5 font-display text-xs font-semibold text-brand-700">
                    {m.year}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-700">{m.detail}</p>
                </li>
              ))}
            </ol>
          </Card>
        </section>
      </div>
    </SiteShell>
  );
}
