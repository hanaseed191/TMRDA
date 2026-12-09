'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  GraduationCap,
  Handshake,
  MapPin,
  Newspaper,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import SiteShell from '@/components/public/SiteShell';
import HeroSlider from '@/components/public/HeroSlider';
import { Badge, ButtonLink } from '@/components/ui';
import { courses as coursesApi } from '@/lib/api';
import { homeFor, useAuth } from '@/lib/auth';
import { thaiDate, thaiDateRange } from '@/lib/format';
import { siteCovers, siteDocs, siteMou, sitePosts, siteSettings } from '@/lib/site-api';
import {
  DEFAULT_COVERS,
  DEFAULT_DOCUMENTS,
  DEFAULT_INSTITUTION_PROFILE,
  DEFAULT_MOU_PARTNERS,
  DEFAULT_POSTS,
} from '@/lib/site-defaults';
import {
  DOC_CATEGORY_META,
  MOU_CATEGORY_LABEL,
  POST_CATEGORY_LABEL,
  type DocCategory,
  type InstitutionProfile,
  type SiteCover,
  type SiteDocument,
  type SiteMouPartner,
  type SitePost,
} from '@/lib/site-types';
import type { TrainingCourse } from '@/lib/types';

export default function HomePage() {
  const { user, ready } = useAuth();
  const [profile, setProfile] = useState<InstitutionProfile>(DEFAULT_INSTITUTION_PROFILE);
  const [covers, setCovers] = useState<SiteCover[]>(DEFAULT_COVERS);
  const [posts, setPosts] = useState<SitePost[]>(DEFAULT_POSTS);
  const [partners, setPartners] = useState<SiteMouPartner[]>(DEFAULT_MOU_PARTNERS);
  const [docs, setDocs] = useState<SiteDocument[]>(DEFAULT_DOCUMENTS);
  const [trainingList, setTrainingList] = useState<TrainingCourse[]>([]);

  useEffect(() => {
    Promise.all([
      siteSettings.get().catch(() => DEFAULT_INSTITUTION_PROFILE),
      siteCovers.list({ activeOnly: true }).catch(() => DEFAULT_COVERS),
      sitePosts.list({ publishedOnly: true }).catch(() => DEFAULT_POSTS),
      siteMou.list({ activeOnly: true }).catch(() => DEFAULT_MOU_PARTNERS),
      siteDocs.list({ publishedOnly: true }).catch(() => DEFAULT_DOCUMENTS),
      coursesApi.list({ publishedOnly: true }).catch(() => [] as TrainingCourse[]),
    ]).then(([p, c, po, m, d, tr]) => {
      setProfile(p);
      setCovers(c);
      setPosts(po);
      setPartners(m);
      setDocs(d);
      setTrainingList(tr);
    });
  }, []);

  const trainingPosts = posts.filter((p) => p.category === 'training').slice(0, 3);
  const newsPosts = posts.filter((p) => p.category !== 'training').slice(0, 3);
  const featuredCourses = trainingList.slice(0, 3);

  const secondaryAction =
    ready && user
      ? { label: 'เข้าสู่ระบบงานของฉัน', href: homeFor(user.role) }
      : { label: 'เข้าสู่ระบบ / สมัครสอบ', href: '/login' };

  return (
    <SiteShell profile={profile}>
      {/* 1. Admin-managed Hero Cover Slider */}
      <HeroSlider covers={covers} secondaryAction={secondaryAction} />

      {/* 2. Highlight Metrics Bar */}
      <section className="relative z-10 mx-auto -mt-8 max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: GraduationCap,
              label: 'หลักสูตรฝึกอบรมและสอบ',
              value: trainingList.length > 0 ? `${trainingList.length} หลักสูตร` : 'เปิดรับสมัครตลอดปี',
              hint: 'สอบทฤษฎีออนไลน์ + ปฏิบัติ',
              href: '/training',
              tone: 'bg-brand-50 text-brand-600',
            },
            {
              icon: Handshake,
              label: 'MOU Training & Company',
              value: `${partners.length} องค์กร`,
              hint: 'เครือข่ายสถานประกอบการและสถาบัน',
              href: '/mou',
              tone: 'bg-sky-50 text-sky-600',
            },
            {
              icon: FileText,
              label: 'คลังความรู้และคู่มือ PDF',
              value: `${docs.length} เอกสาร`,
              hint: 'สมรรถนะวิชาชีพ · สพร. · ทล.บ.',
              href: '/knowledge',
              tone: 'bg-emerald-50 text-emerald-600',
            },
            {
              icon: Award,
              label: 'มาตรฐานการประเมินผล',
              value: 'ผู้ประเมิน 3 ท่าน',
              hint: 'โปร่งใส ตรวจสอบเลขที่ใบประกาศได้',
              href: '/about',
              tone: 'bg-amber-50 text-amber-600',
            },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="card group flex items-start gap-4 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lift"
            >
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.tone}`}>
                <item.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-medium text-zinc-500">{item.label}</div>
                <div className="mt-1 font-display text-xl font-semibold tracking-tight text-zinc-950 tabular">
                  {item.value}
                </div>
                <div className="mt-1 text-xs text-zinc-500">{item.hint}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. หัวข้ออบรม & ตารางอบรม (Matches WordPress การฝึกอบรม + Live DB Courses) */}
      <section className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <div className="eyebrow !text-brand-600">TRAINING COURSES &amp; SCHEDULE</div>
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              หัวข้ออบรมและตารางฝึกอบรม
            </h2>
            <p className="max-w-2xl text-sm text-zinc-500 sm:text-[0.9375rem]">
              หลักสูตรฝึกอบรมและทดสอบมาตรฐานฝีมือแรงงานที่เปิดรับสมัคร พร้อมข่าวสารกิจกรรมการฝึกอบรมล่าสุดจากศูนย์สอบ
            </p>
          </div>
          <ButtonLink href="/training" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
            ดูหัวข้ออบรมทั้งหมด
          </ButtonLink>
        </div>

        {/* Live Published Courses from TMRDA Platform */}
        {featuredCourses.length > 0 && (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((c) => (
              <article
                key={c.id}
                className="card group flex flex-col justify-between p-6 transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="red" dot>
                      {c.branch_name || 'หลักสูตรมาตรฐาน'}
                    </Badge>
                    {c.level_name && <Badge tone="neutral">{c.level_name}</Badge>}
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-zinc-950 transition group-hover:text-brand-600">
                    {c.course_name}
                  </h3>
                  {c.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-zinc-500">{c.description}</p>
                  )}
                  <dl className="mt-5 space-y-2 border-t border-zinc-100 pt-4 text-xs text-zinc-600">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-3.5 w-3.5 text-brand-500" />
                      <span>{thaiDateRange(c.startswith_date, c.endswith_date)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-zinc-400" />
                      <span>ระยะเวลาอบรม {c.traning_hours || 0} ชั่วโมง</span>
                    </div>
                    {c.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                        <span className="truncate">{c.location}</span>
                      </div>
                    )}
                    {c.limit_course > 0 && (
                      <div className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-zinc-400" />
                        <span>รับจำนวน {c.limit_course} คน</span>
                      </div>
                    )}
                  </dl>
                </div>

                <div className="mt-6 flex items-center justify-between gap-2 border-t border-zinc-100 pt-4">
                  <span className="truncate text-xs text-zinc-400">{c.agency_name || profile.institution_name}</span>
                  <Link
                    href={user ? '/courses' : '/register'}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition hover:text-brand-700"
                  >
                    สมัครเรียน
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Training Topics / Posts Grid (Matches WordPress การฝึกอบรม) */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {trainingPosts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${encodeURIComponent(post.slug)}`}
              className="card group overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-zinc-100">
                {post.cover_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.cover_url}
                    alt={post.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-ink-950 text-ink-500">
                    <BookOpen className="h-8 w-8" />
                  </div>
                )}
                <div className="absolute left-3 top-3">
                  <Badge tone="red" className="bg-surface/95 backdrop-blur-sm">
                    {POST_CATEGORY_LABEL[post.category]}
                  </Badge>
                </div>
              </div>
              <div className="p-5">
                <div className="text-xs text-zinc-400">{thaiDate(post.published_at)}</div>
                <h3 className="mt-1.5 line-clamp-2 font-display text-base font-semibold text-zinc-950 transition group-hover:text-brand-600">
                  {post.title}
                </h3>
                {post.excerpt && (
                  <p className="mt-2 line-clamp-2 text-sm text-zinc-500">{post.excerpt}</p>
                )}
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-600">
                  อ่านรายละเอียด
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Knowledge Base / PDF Download Center Spotlight */}
      <section className="relative overflow-hidden border-y border-white/[0.06] bg-ink-950 py-16 text-white lg:py-20">
        <div className="bg-dots-dark pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-[360px] w-[360px] rounded-full bg-brand-600/20 blur-[120px]" />

        <div className="relative mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <div className="eyebrow !text-brand-400">KNOWLEDGE BASE &amp; PDF LIBRARY</div>
              <h2 className="font-display text-2xl font-semibold tracking-tight !text-white sm:text-3xl">
                คลังความรู้และศูนย์ดาวน์โหลดเอกสาร PDF
              </h2>
              <p className="max-w-2xl text-sm text-ink-400 sm:text-[0.9375rem]">
                รวมคู่มือการทดสอบสมรรถนะวิชาชีพ เอกสารสถาบันพัฒนาฝีมือแรงงาน (สพร.) และหลักสูตรเทคโนโลยีบัณฑิต พร้อมดาวน์โหลดใช้งานทันที
              </p>
            </div>
            <Link
              href="/knowledge"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-medium text-white transition hover:bg-brand-500"
            >
              เปิดคลังเอกสารทั้งหมด
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* 3 Pillars from WordPress */}
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {(['competency', 'dsd', 'btech'] as DocCategory[]).map((cat) => {
              const meta = DOC_CATEGORY_META[cat];
              const count = docs.filter((d) => d.category === cat).length;
              return (
                <Link
                  key={cat}
                  href={`/knowledge?category=${cat}`}
                  className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-brand-500/40 hover:bg-white/[0.07]"
                >
                  <div>
                    <div className="flex items-center gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={meta.image}
                        alt={meta.label}
                        className="h-14 w-14 shrink-0 rounded-xl border border-white/10 bg-white object-contain p-1.5"
                      />
                      <div>
                        <span className="inline-flex rounded-full bg-brand-500/15 px-2.5 py-0.5 text-[0.6875rem] font-semibold text-brand-300">
                          {count} ไฟล์พร้อมโหลด
                        </span>
                        <h3 className="mt-1.5 font-display text-base font-semibold !text-white group-hover:text-brand-300">
                          {meta.label}
                        </h3>
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-ink-400">{meta.description}</p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand-400">
                    <Download className="h-4 w-4" />
                    ดาวน์โหลดเอกสารในหมวดนี้
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Blog & Public Relations */}
      <section className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <div className="eyebrow !text-brand-600">BLOG &amp; ANNOUNCEMENTS</div>
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              ข่าวประชาสัมพันธ์และบทความล่าสุด
            </h2>
            <p className="max-w-2xl text-sm text-zinc-500 sm:text-[0.9375rem]">
              อัปเดตข่าวสาร ประกาศรับสมัครสอบ กิจกรรมศูนย์ทดสอบ และบทความน่ารู้ด้านทักษะวิชาชีพ
            </p>
          </div>
          <ButtonLink href="/blog" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
            อ่านบทความทั้งหมด
          </ButtonLink>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {newsPosts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${encodeURIComponent(post.slug)}`}
              className="card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-zinc-100">
                {post.cover_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.cover_url}
                    alt={post.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-zinc-100 text-zinc-400">
                    <Newspaper className="h-8 w-8" />
                  </div>
                )}
                <div className="absolute left-3 top-3">
                  <Badge tone="blue" className="bg-surface/95 backdrop-blur-sm">
                    {POST_CATEGORY_LABEL[post.category]}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="text-xs text-zinc-400">{thaiDate(post.published_at)}</div>
                <h3 className="mt-1.5 line-clamp-2 font-display text-base font-semibold text-zinc-950 transition group-hover:text-brand-600">
                  {post.title}
                </h3>
                {post.excerpt && (
                  <p className="mt-2 line-clamp-3 flex-1 text-sm text-zinc-500">{post.excerpt}</p>
                )}
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-600">
                  อ่านต่อ
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. MOU Training & Company */}
      <section className="border-y border-zinc-200/70 bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <div className="eyebrow !text-brand-600">MOU TRAINING &amp; COMPANY</div>
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                เครือข่ายความร่วมมือ MOU และสถานประกอบการ
              </h2>
              <p className="max-w-2xl text-sm text-zinc-500 sm:text-[0.9375rem]">
                พันธมิตรภาคอุตสาหกรรม สถานประกอบการ และหน่วยงานที่ร่วมพัฒนาการฝึกอบรมและทดสอบมาตรฐานฝีมือแรงงานกับศูนย์สอบ
              </p>
            </div>
            <ButtonLink href="/mou" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
              ดูพันธมิตรทั้งหมด ({partners.length})
            </ButtonLink>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {partners.slice(0, 10).map((m) => (
              <div
                key={m.id}
                className="group flex flex-col items-center rounded-2xl border border-zinc-200/80 bg-canvas/60 p-4 text-center transition hover:-translate-y-0.5 hover:border-brand-200 hover:bg-surface hover:shadow-card"
              >
                <div className="flex h-20 w-full items-center justify-center rounded-xl bg-white p-2.5 ring-1 ring-zinc-100">
                  {m.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.logo_url}
                      alt={m.name}
                      className="max-h-16 max-w-full object-contain transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <Handshake className="h-7 w-7 text-zinc-300" />
                  )}
                </div>
                <div className="mt-3 line-clamp-1 text-xs font-semibold text-zinc-800">{m.name}</div>
                <div className="mt-0.5 text-[0.6875rem] text-zinc-400">
                  {MOU_CATEGORY_LABEL[m.category]}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. About Institution & Quick Contact */}
      <section className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="card overflow-hidden">
          <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
            <div className="relative min-h-[280px] bg-ink-950">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profile.campus_image_url || '/site/campus.jpg'}
                alt={profile.institution_name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                <div className="inline-flex items-center gap-2 rounded-full bg-brand-600/90 px-3 py-1 text-xs font-semibold">
                  <Building2 className="h-3.5 w-3.5" />
                  ก่อตั้งตั้งแต่ พ.ศ. 2481
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold !text-white">
                  {profile.institution_name}
                </h3>
                <p className="mt-1 text-xs text-ink-200">{profile.address}</p>
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
              <div>
                <div className="eyebrow !text-brand-600">ABOUT OUR INSTITUTION</div>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                  {profile.about_center_title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">{profile.about_center_body}</p>

                <ul className="mt-5 space-y-2.5">
                  {profile.about_center_highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-6">
                <ButtonLink href="/about" variant="dark" icon={<ShieldCheck className="h-4 w-4" />}>
                  ข้อมูลและประวัติสถานศึกษา
                </ButtonLink>
                <ButtonLink href="/contact" variant="outline" icon={<Phone className="h-4 w-4" />}>
                  ติดต่อศูนย์สอบ
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
