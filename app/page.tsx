'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  Newspaper,
  Phone,
  Users,
} from 'lucide-react';
import SiteShell from '@/components/public/SiteShell';
import HeroSlider from '@/components/public/HeroSlider';
import MouMarquee from '@/components/public/MouMarquee';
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
      {/* 1. Full-bleed Widescreen Hero Cover Slider */}
      <HeroSlider covers={covers} secondaryAction={secondaryAction} />

      {/* 2. หัวข้ออบรมและตารางฝึกอบรม */}
      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="flex flex-col justify-between gap-3 border-b border-zinc-200/80 pb-5 sm:flex-row sm:items-end">
          <div className="border-l-4 border-brand-600 pl-3.5">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
              หัวข้ออบรมและตารางฝึกอบรม
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              หลักสูตรที่เปิดรับสมัครผ่านระบบ TMRDA พร้อมข่าวกิจกรรมการฝึกอบรมล่าสุด
            </p>
          </div>
          <ButtonLink href="/training" variant="outline" size="sm" iconRight={<ArrowRight className="h-4 w-4" />}>
            ดูทั้งหมด
          </ButtonLink>
        </div>

        {/* Live Published Courses */}
        {featuredCourses.length > 0 && (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((c) => (
              <article
                key={c.id}
                className="card group flex flex-col justify-between p-5 transition hover:border-brand-200 hover:shadow-lift"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="red" dot>
                      {c.branch_name || 'หลักสูตรมาตรฐาน'}
                    </Badge>
                    {c.level_name && <Badge tone="neutral">{c.level_name}</Badge>}
                  </div>
                  <h3 className="mt-3.5 font-display text-lg font-semibold leading-snug text-zinc-950 transition group-hover:text-brand-600">
                    {c.course_name}
                  </h3>
                  {c.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-zinc-500">{c.description}</p>
                  )}
                  <dl className="mt-4 space-y-1.5 border-t border-zinc-100 pt-3.5 text-xs text-zinc-600">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-3.5 w-3.5 text-brand-500" />
                      <span>{thaiDateRange(c.startswith_date, c.endswith_date)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-zinc-400" />
                      <span>ระยะเวลา {c.traning_hours || 0} ชั่วโมง</span>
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

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3.5">
                  <span className="truncate text-xs text-zinc-400">{c.agency_name || profile.institution_name}</span>
                  <Link
                    href={user ? '/courses' : '/register'}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
                  >
                    สมัครเรียน
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Training Posts */}
        {trainingPosts.length > 0 && (
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {trainingPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${encodeURIComponent(post.slug)}`}
                className="card group overflow-hidden transition hover:shadow-lift"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-zinc-100">
                  {post.cover_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.cover_url}
                      alt={post.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-zinc-100 text-zinc-400">
                      <BookOpen className="h-8 w-8" />
                    </div>
                  )}
                  <div className="absolute left-3 top-3">
                    <Badge tone="red" className="bg-surface/95 backdrop-blur-sm">
                      {POST_CATEGORY_LABEL[post.category]}
                    </Badge>
                  </div>
                </div>
                <div className="p-4 sm:p-5">
                  <div className="text-xs text-zinc-400">{thaiDate(post.published_at)}</div>
                  <h3 className="mt-1 line-clamp-2 font-display text-base font-semibold text-zinc-950 transition group-hover:text-brand-600">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="mt-1.5 line-clamp-2 text-sm text-zinc-500">{post.excerpt}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3. ข่าวประชาสัมพันธ์และบทความ */}
      <section className="border-y border-zinc-200/80 bg-surface py-12 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-3 border-b border-zinc-200/80 pb-5 sm:flex-row sm:items-end">
          <div className="border-l-4 border-brand-600 pl-3.5">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
              ประชาสัมพันธ์และบทความ
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              ข่าวสาร กิจกรรมศูนย์ทดสอบ และประกาศสำคัญจากวิทยาลัยเทคนิคสมุทรสาคร
            </p>
          </div>
          <ButtonLink href="/blog" variant="outline" size="sm" iconRight={<ArrowRight className="h-4 w-4" />}>
            อ่านข่าวทั้งหมด
          </ButtonLink>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {newsPosts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${encodeURIComponent(post.slug)}`}
              className="card group flex flex-col overflow-hidden transition hover:shadow-lift"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-zinc-100">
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
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="text-xs text-zinc-400">{thaiDate(post.published_at)}</div>
                <h3 className="mt-1 line-clamp-2 font-display text-base font-semibold text-zinc-950 transition group-hover:text-brand-600">
                  {post.title}
                </h3>
                {post.excerpt && (
                  <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-zinc-500">{post.excerpt}</p>
                )}
                <div className="mt-3.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-600">
                  อ่านต่อ
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
        </div>
      </section>

      {/* 4. คลังความรู้และศูนย์ดาวน์โหลด PDF */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-3 border-b border-zinc-200/80 pb-5 sm:flex-row sm:items-end">
            <div className="border-l-4 border-brand-600 pl-3.5">
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
                คลังความรู้และเอกสารดาวน์โหลด (PDF)
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                ดาวน์โหลดคู่มือศูนย์ทดสอบสมรรถนะวิชาชีพ เอกสาร สพร. และหลักสูตรเทคโนโลยีบัณฑิต
              </p>
            </div>
            <ButtonLink href="/knowledge" variant="primary" size="sm" iconRight={<ArrowRight className="h-4 w-4" />}>
              เปิดหน้าดาวน์โหลดทั้งหมด ({docs.length})
            </ButtonLink>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {(['competency', 'dsd', 'btech'] as DocCategory[]).map((cat) => {
              const meta = DOC_CATEGORY_META[cat];
              const count = docs.filter((d) => d.category === cat).length;
              return (
                <Link
                  key={cat}
                  href={`/knowledge?category=${cat}`}
                  className="group flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-canvas/50 p-5 transition hover:border-brand-300 hover:bg-surface hover:shadow-card"
                >
                  <div>
                    <div className="flex items-center gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={meta.image}
                        alt={meta.label}
                        className="h-14 w-14 shrink-0 rounded-xl border border-zinc-200 bg-white object-contain p-1.5"
                      />
                      <div>
                        <span className="text-xs font-medium text-brand-600">{count} เอกสารพร้อมโหลด</span>
                        <h3 className="mt-0.5 font-display text-base font-semibold text-zinc-950 group-hover:text-brand-600">
                          {meta.label}
                        </h3>
                      </div>
                    </div>
                    <p className="mt-3.5 text-sm leading-relaxed text-zinc-600">{meta.description}</p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600">
                    <Download className="h-4 w-4" />
                    ดาวน์โหลด PDF
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. ข้อมูลสถานศึกษาและศูนย์ทดสอบ */}
      <section className="mx-auto max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-10 lg:pb-16">
        <div className="card overflow-hidden">
          <div className="grid lg:grid-cols-[1fr_1.15fr]">
            <div className="relative min-h-[280px] bg-ink-950">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profile.campus_image_url || '/site/campus.jpg'}
                alt={profile.institution_name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <div className="text-xs font-medium text-brand-300">ก่อตั้งตั้งแต่ พ.ศ. 2481</div>
                <h3 className="mt-1 font-display text-xl font-semibold !text-white">{profile.institution_name}</h3>
                <p className="mt-0.5 text-xs text-ink-200">{profile.address}</p>
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight">
                  {profile.about_center_title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">{profile.about_center_body}</p>

                <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {profile.about_center_highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-zinc-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-5">
                <ButtonLink href="/about" variant="dark">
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

      {/* 6. MOU Training & Company — Left-to-Right Running Logo Marquee (Bottom) */}
      <section className="border-t border-zinc-200/80 bg-surface py-12 lg:py-14">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="border-l-4 border-brand-600 pl-3.5">
              <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
                MOU Training &amp; Company
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                เครือข่ายสถานประกอบการและองค์กรพันธมิตรที่ร่วมพัฒนาการฝึกอบรมและทดสอบมาตรฐานฝีมือแรงงาน ({partners.length} แห่ง)
              </p>
            </div>
            <ButtonLink href="/mou" variant="outline" size="sm" iconRight={<ArrowRight className="h-4 w-4" />}>
              ดูรายชื่อทั้งหมด
            </ButtonLink>
          </div>
        </div>

        <MouMarquee partners={partners} />
      </section>
    </SiteShell>
  );
}
