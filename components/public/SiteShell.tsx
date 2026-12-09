'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  BookOpen,
  Building2,
  ChevronDown,
  FileDown,
  Globe,
  Handshake,
  History,
  LayoutDashboard,
  Mail,
  MapPin,
  Menu,
  Newspaper,
  Phone,
  Settings2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Brand } from '@/components/Brand';
import { ButtonLink } from '@/components/ui';
import { ThemeToggle } from '@/lib/theme';
import { homeFor, useAuth } from '@/lib/auth';
import { cn } from '@/lib/cn';
import { DEFAULT_INSTITUTION_PROFILE } from '@/lib/site-defaults';
import { siteSettings } from '@/lib/site-api';
import type { InstitutionProfile } from '@/lib/site-types';

const PRIMARY_NAV = [
  { label: 'หน้าแรก', href: '/', exact: true },
  { label: 'หัวข้ออบรม', href: '/training' },
  { label: 'บทความ / ข่าวสาร', href: '/blog' },
  { label: 'MOU', href: '/mou' },
  { label: 'คลังความรู้', href: '/knowledge' },
];

const ABOUT_SUB = [
  {
    label: 'เกี่ยวกับศูนย์ทดสอบ',
    desc: 'พันธกิจ มาตรฐาน และระบบการสอบ TMRDA',
    href: '/about#center',
    icon: ShieldCheck,
  },
  {
    label: 'ข้อมูลสถานศึกษา',
    desc: 'ที่ตั้ง อาณาเขต และข้อมูลวิทยาลัยเทคนิคสมุทรสาคร',
    href: '/about#institution',
    icon: Building2,
  },
  {
    label: 'ประวัติการจัดการศึกษา',
    desc: 'ลำดับเหตุการณ์สำคัญตั้งแต่ พ.ศ. 2481 ถึงปัจจุบัน',
    href: '/about#history',
    icon: History,
  },
];

function navActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(href + '/');
}

export default function SiteShell({
  children,
  profile: initialProfile,
}: {
  children: React.ReactNode;
  profile?: InstitutionProfile;
}) {
  const pathname = usePathname() || '/';
  const { user, ready } = useAuth();
  const [profile, setProfile] = useState<InstitutionProfile>(initialProfile || DEFAULT_INSTITUTION_PROFILE);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const aboutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialProfile) {
      setProfile(initialProfile);
      return;
    }
    siteSettings
      .get()
      .then(setProfile)
      .catch(() => {});
  }, [initialProfile]);

  useEffect(() => {
    setMobileOpen(false);
    setAboutOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (aboutRef.current && !aboutRef.current.contains(e.target as Node)) setAboutOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const aboutActive = pathname === '/about';

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      {/* Top accent strip */}
      <div className="hidden border-b border-white/[0.06] bg-ink-950 text-xs text-ink-300 lg:block">
        <div className="mx-auto flex h-9 max-w-[1280px] items-center justify-between px-6 lg:px-8">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5 text-ink-400">
              <MapPin className="h-3.5 w-3.5 text-brand-400" />
              {profile.institution_name} · สมุทรสาคร
            </span>
            <a href={`tel:${profile.contact_mobile}`} className="inline-flex items-center gap-1.5 transition hover:text-white">
              <Phone className="h-3.5 w-3.5 text-brand-400" />
              {profile.contact_mobile}
            </a>
            <a href={`mailto:${profile.contact_email}`} className="inline-flex items-center gap-1.5 transition hover:text-white">
              <Mail className="h-3.5 w-3.5 text-brand-400" />
              {profile.contact_email}
            </a>
          </div>
          <div className="flex items-center gap-4 text-ink-400">
            <span>{profile.office_hours}</span>
            {ready && user?.role === 'admin' && (
              <Link
                href="/admin/website"
                className="inline-flex items-center gap-1 rounded-md bg-brand-600/20 px-2 py-0.5 text-[0.75rem] font-medium text-brand-300 transition hover:bg-brand-600/30"
              >
                <Settings2 className="h-3 w-3" />
                จัดการเนื้อหาเว็บ
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main sticky navigation */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/75 bg-surface/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0 rounded-xl focus-visible:outline-none">
            <Brand />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="เมนูหลัก">
            {PRIMARY_NAV.map((item) => {
              const active = navActive(pathname, item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'rounded-xl px-3.5 py-2 text-sm font-medium transition',
                    active
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Institution Dropdown */}
            <div className="relative" ref={aboutRef}>
              <button
                type="button"
                onClick={() => setAboutOpen((v) => !v)}
                className={cn(
                  'inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-medium transition',
                  aboutActive || aboutOpen
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                )}
                aria-expanded={aboutOpen}
              >
                ข้อมูลสถานศึกษา
                <ChevronDown className={cn('h-4 w-4 transition-transform', aboutOpen && 'rotate-180')} />
              </button>
              {aboutOpen && (
                <div className="absolute left-0 top-12 w-80 animate-scale-in rounded-2xl border border-zinc-200 bg-surface p-2 shadow-pop">
                  {ABOUT_SUB.map((s) => (
                    <Link
                      key={s.href}
                      href={s.href}
                      onClick={() => setAboutOpen(false)}
                      className="flex items-start gap-3 rounded-xl p-3 transition hover:bg-zinc-50"
                    >
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                        <s.icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-zinc-900">{s.label}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-zinc-500">{s.desc}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/contact"
              className={cn(
                'rounded-xl px-3.5 py-2 text-sm font-medium transition',
                pathname === '/contact'
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
              )}
            >
              ติดต่อเรา
            </Link>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            {ready && user ? (
              <div className="hidden items-center gap-2 sm:flex">
                {user.role === 'admin' && (
                  <ButtonLink href="/admin/website" variant="outline" size="sm" icon={<Settings2 className="h-3.5 w-3.5" />}>
                    จัดการเว็บ
                  </ButtonLink>
                )}
                <ButtonLink href={homeFor(user.role)} variant="primary" size="sm" icon={<LayoutDashboard className="h-3.5 w-3.5" />}>
                  เข้าสู่ระบบงาน
                </ButtonLink>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <ButtonLink href="/login" variant="ghost" size="sm">
                  เข้าสู่ระบบ
                </ButtonLink>
                <ButtonLink href="/register" variant="primary" size="sm" iconRight={<ArrowRight className="h-3.5 w-3.5" />}>
                  สมัครสมาชิก
                </ButtonLink>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl p-2 text-zinc-700 hover:bg-zinc-100 lg:hidden"
              aria-label="เปิดเมนู"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-black/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 right-0 flex w-[300px] max-w-[85vw] animate-slide-in-right flex-col bg-surface shadow-pop">
            <div className="flex h-16 items-center justify-between border-b border-zinc-100 px-5">
              <Brand subtitle={false} />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100"
                aria-label="ปิดเมนู"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 space-y-1 overflow-y-auto p-4">
              {PRIMARY_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex h-11 items-center rounded-xl px-3.5 text-sm font-medium transition',
                    navActive(pathname, item.href, item.exact)
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-zinc-700 hover:bg-zinc-100'
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-2">
                <div className="px-3.5 pb-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-zinc-400">
                  ข้อมูลเกี่ยวกับสถานศึกษา
                </div>
                {ABOUT_SUB.map((s) => (
                  <Link
                    key={s.href}
                    href={s.href}
                    className="flex h-10 items-center gap-2.5 rounded-xl px-3.5 text-sm text-zinc-700 hover:bg-zinc-100"
                  >
                    <s.icon className="h-4 w-4 text-brand-500" />
                    {s.label}
                  </Link>
                ))}
              </div>
              <Link
                href="/contact"
                className={cn(
                  'flex h-11 items-center rounded-xl px-3.5 text-sm font-medium transition',
                  pathname === '/contact' ? 'bg-brand-50 text-brand-700' : 'text-zinc-700 hover:bg-zinc-100'
                )}
              >
                ติดต่อเรา
              </Link>
            </div>
            <div className="space-y-2 border-t border-zinc-100 p-4">
              {ready && user ? (
                <>
                  {user.role === 'admin' && (
                    <ButtonLink href="/admin/website" variant="outline" className="w-full" icon={<Settings2 className="h-4 w-4" />}>
                      จัดการเนื้อหาเว็บ
                    </ButtonLink>
                  )}
                  <ButtonLink href={homeFor(user.role)} variant="primary" className="w-full" icon={<LayoutDashboard className="h-4 w-4" />}>
                    เข้าสู่ระบบงาน
                  </ButtonLink>
                </>
              ) : (
                <>
                  <ButtonLink href="/login" variant="outline" className="w-full">
                    เข้าสู่ระบบ
                  </ButtonLink>
                  <ButtonLink href="/register" variant="primary" className="w-full">
                    สมัครสมาชิก / สมัครสอบ
                  </ButtonLink>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="relative overflow-hidden border-t border-white/[0.06] bg-ink-950 text-ink-300">
        <div className="bg-dots-dark pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -right-40 -top-40 h-[380px] w-[380px] rounded-full bg-brand-600/15 blur-[120px]" />

        <div className="relative mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
            {/* Brand column */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.logo_url || '/site/logo.jpg'}
                  alt={profile.site_name}
                  className="h-11 w-11 rounded-xl border border-white/10 bg-white object-cover p-0.5"
                />
                <div>
                  <div className="font-display text-lg font-semibold text-white">{profile.site_name}</div>
                  <div className="text-xs text-ink-400">{profile.institution_name}</div>
                </div>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-ink-400">{profile.hero_tagline}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-brand-500"
                >
                  สมัครสมาชิก
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-ink-200 transition hover:bg-white/10"
                >
                  เข้าสู่ระบบสอบออนไลน์
                </Link>
              </div>
            </div>

            {/* Quick links */}
            <div>
              <h3 className="font-display text-sm font-semibold text-white">เมนูหลัก</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-ink-400">
                <li>
                  <Link href="/training" className="inline-flex items-center gap-2 transition hover:text-white">
                    <BookOpen className="h-3.5 w-3.5 text-brand-400" />
                    หัวข้ออบรมและตารางอบรม
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="inline-flex items-center gap-2 transition hover:text-white">
                    <Newspaper className="h-3.5 w-3.5 text-brand-400" />
                    บทความและข่าวประชาสัมพันธ์
                  </Link>
                </li>
                <li>
                  <Link href="/mou" className="inline-flex items-center gap-2 transition hover:text-white">
                    <Handshake className="h-3.5 w-3.5 text-brand-400" />
                    MOU Training &amp; Company
                  </Link>
                </li>
                <li>
                  <Link href="/knowledge" className="inline-flex items-center gap-2 transition hover:text-white">
                    <FileDown className="h-3.5 w-3.5 text-brand-400" />
                    คลังความรู้ (ดาวน์โหลด PDF)
                  </Link>
                </li>
              </ul>
            </div>

            {/* Institution */}
            <div>
              <h3 className="font-display text-sm font-semibold text-white">ข้อมูลสถานศึกษา</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-ink-400">
                <li>
                  <Link href="/about#center" className="transition hover:text-white">
                    เกี่ยวกับศูนย์ทดสอบ
                  </Link>
                </li>
                <li>
                  <Link href="/about#institution" className="transition hover:text-white">
                    ข้อมูลวิทยาลัยเทคนิคสมุทรสาคร
                  </Link>
                </li>
                <li>
                  <Link href="/about#history" className="transition hover:text-white">
                    ประวัติการจัดการศึกษา
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="transition hover:text-white">
                    ติดต่อเราและแผนที่
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="font-display text-sm font-semibold text-white">ติดต่อศูนย์สอบ</h3>
              <ul className="mt-4 space-y-3 text-sm text-ink-400">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                  <span className="leading-relaxed">{profile.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-brand-400" />
                  <a href={`tel:${profile.contact_mobile}`} className="transition hover:text-white">
                    {profile.contact_mobile} / {profile.phone}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-brand-400" />
                  <a href={`mailto:${profile.contact_email}`} className="transition hover:text-white">
                    {profile.contact_email}
                  </a>
                </li>
                {profile.website && (
                  <li className="flex items-center gap-2.5">
                    <Globe className="h-4 w-4 shrink-0 text-brand-400" />
                    <a
                      href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`}
                      target="_blank"
                      rel="noreferrer"
                      className="transition hover:text-white"
                    >
                      {profile.website.replace(/^https?:\/\//, '')}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-ink-500 sm:flex-row">
            <p>© {new Date().getFullYear() + 543} {profile.site_name} · {profile.institution_name}</p>
            <p>Training Management &amp; Registration Data Administration</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
