'use client';

import React, { useEffect, useState } from 'react';
import { Clock, Globe, Mail, MapPin, Phone, UserRound } from 'lucide-react';
import SiteShell from '@/components/public/SiteShell';
import { ButtonLink, Card } from '@/components/ui';
import { siteSettings } from '@/lib/site-api';
import { DEFAULT_INSTITUTION_PROFILE } from '@/lib/site-defaults';
import type { InstitutionProfile } from '@/lib/site-types';

export default function ContactPage() {
  const [profile, setProfile] = useState<InstitutionProfile>(DEFAULT_INSTITUTION_PROFILE);

  useEffect(() => {
    siteSettings
      .get()
      .then(setProfile)
      .catch(() => setProfile(DEFAULT_INSTITUTION_PROFILE));
  }, []);

  return (
    <SiteShell profile={profile}>
      <section className="relative overflow-hidden bg-ink-950 py-14 text-white">
        <div className="bg-dots-dark pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -left-24 -top-24 h-[320px] w-[320px] rounded-full bg-brand-600/20 blur-[100px]" />
        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="eyebrow !text-brand-400">CONTACT US</div>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight !text-white sm:text-4xl">
            ติดต่อเรา · {profile.contact_center_name}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-ink-300 sm:text-base">
            สอบถามข้อมูลการสมัครอบรม ตารางสอบมาตรฐานฝีมือแรงงาน การขอใบประกาศนียบัตร หรือความร่วมมือ MOU กับสถานประกอบการ
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Contact Details */}
          <div className="space-y-4">
            <Card className="p-6 sm:p-8">
              <div className="eyebrow !text-brand-600">TESTING CENTER COORDINATOR</div>
              <h2 className="mt-2 font-display text-xl font-semibold">{profile.contact_center_name}</h2>

              <div className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <UserRound className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="font-semibold text-zinc-950">{profile.contact_person}</div>
                    <div className="mt-0.5 text-zinc-500">{profile.contact_position}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Phone className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-xs text-zinc-400">โทรศัพท์ติดต่อ</div>
                    <a href={`tel:${profile.contact_mobile}`} className="mt-0.5 block font-semibold text-zinc-950 hover:text-brand-600">
                      {profile.contact_mobile}
                    </a>
                    <div className="text-xs text-zinc-500">โทรศัพท์วิทยาลัย: {profile.phone}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-xs text-zinc-400">อีเมล</div>
                    <a href={`mailto:${profile.contact_email}`} className="mt-0.5 block font-semibold text-zinc-950 hover:text-brand-600">
                      {profile.contact_email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-xs text-zinc-400">ที่อยู่</div>
                    <div className="mt-0.5 leading-relaxed text-zinc-800">{profile.address}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Clock className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="text-xs text-zinc-400">เวลาทำการ</div>
                    <div className="mt-0.5 text-zinc-800">{profile.office_hours}</div>
                  </div>
                </div>

                {profile.website && (
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <Globe className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-xs text-zinc-400">เว็บไซต์วิทยาลัย</div>
                      <a
                        href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-0.5 block font-medium text-brand-600 hover:underline"
                      >
                        {profile.website}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-zinc-100 pt-6">
                <ButtonLink href="/register" variant="primary">
                  สมัครสมาชิกออนไลน์
                </ButtonLink>
                <ButtonLink href="/training" variant="outline">
                  ดูหัวข้ออบรม
                </ButtonLink>
              </div>
            </Card>
          </div>

          {/* Google Maps Embed */}
          <Card className="overflow-hidden">
            <div className="h-full min-h-[420px] w-full bg-zinc-100">
              {profile.map_embed_url ? (
                <iframe
                  src={profile.map_embed_url}
                  title={`แผนที่ ${profile.institution_name}`}
                  className="h-full min-h-[460px] w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full items-center justify-center p-8 text-sm text-zinc-400">
                  ยังไม่ได้ตั้งค่าลิงก์ Google Maps Embed
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </SiteShell>
  );
}
