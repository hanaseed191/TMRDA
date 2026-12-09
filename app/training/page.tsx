'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock,
  GraduationCap,
  MapPin,
  Search,
  Users,
} from 'lucide-react';
import SiteShell from '@/components/public/SiteShell';
import Pagination from '@/components/public/Pagination';
import { Badge, ButtonLink, EmptyState, Input } from '@/components/ui';
import { courses as coursesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { thaiDate, thaiDateRange } from '@/lib/format';
import { sitePosts } from '@/lib/site-api';
import { DEFAULT_POSTS } from '@/lib/site-defaults';
import { POST_CATEGORY_LABEL, type SitePost } from '@/lib/site-types';
import type { TrainingCourse } from '@/lib/types';

export default function TrainingPage() {
  const { user } = useAuth();
  const [courseList, setCourseList] = useState<TrainingCourse[]>([]);
  const [trainingPosts, setTrainingPosts] = useState<SitePost[]>(
    DEFAULT_POSTS.filter((p) => p.category === 'training')
  );
  const [query, setQuery] = useState('');
  const [branch, setBranch] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPage(1);
  }, [query, branch]);

  useEffect(() => {
    Promise.all([
      coursesApi.list({ publishedOnly: true }).catch(() => [] as TrainingCourse[]),
      sitePosts.list({ publishedOnly: true, category: 'training' }).catch(() =>
        DEFAULT_POSTS.filter((p) => p.category === 'training')
      ),
    ]).then(([c, p]) => {
      setCourseList(c);
      setTrainingPosts(p);
      setLoading(false);
    });
  }, []);

  const branches = useMemo(() => {
    const set = new Set(courseList.map((c) => c.branch_name).filter(Boolean));
    return Array.from(set);
  }, [courseList]);

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courseList.filter((c) => {
      if (branch !== 'all' && c.branch_name !== branch) return false;
      if (!q) return true;
      return (
        c.course_name.toLowerCase().includes(q) ||
        (c.branch_name || '').toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q) ||
        (c.location || '').toLowerCase().includes(q)
      );
    });
  }, [courseList, query, branch]);

  const paginatedCourses = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredCourses.slice(start, start + pageSize);
  }, [filteredCourses, page, pageSize]);

  return (
    <SiteShell>
      {/* Header */}
      <section className="border-b border-zinc-200/80 bg-surface py-10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="border-l-4 border-brand-600 pl-4">
            <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              หัวข้ออบรมและตารางฝึกอบรม
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-zinc-500 sm:text-base">
              หลักสูตรฝึกอบรมและทดสอบมาตรฐานฝีมือแรงงานที่เปิดรับสมัครผ่านระบบ TMRDA พร้อมข่าวกิจกรรมการฝึกอบรมของศูนย์สอบ
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-12 px-4 py-10 sm:px-6 lg:px-10">
        {/* Live Courses from DB */}
        <section>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-xl font-semibold sm:text-2xl">
                หลักสูตรที่เปิดรับสมัคร ({filteredCourses.length})
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                ดึงข้อมูลแบบเรียลไทม์จากระบบบริหารการฝึกอบรม TMRDA
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-full sm:w-64">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ค้นหาหลักสูตร สาขา สถานที่…"
                  leading={<Search className="h-4 w-4" />}
                />
              </div>
              <ButtonLink href={user ? '/courses' : '/register'} variant="primary" iconRight={<ArrowRight className="h-4 w-4" />}>
                {user ? 'ไปหน้าสมัครหลักสูตร' : 'สมัครสมาชิกเพื่อลงทะเบียน'}
              </ButtonLink>
            </div>
          </div>

          {branches.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setBranch('all')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  branch === 'all'
                    ? 'bg-brand-600 text-white'
                    : 'border border-zinc-200 bg-surface text-zinc-600 hover:bg-zinc-50'
                }`}
              >
                ทุกสาขา ({courseList.length})
              </button>
              {branches.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBranch(b)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    branch === b
                      ? 'bg-brand-600 text-white'
                      : 'border border-zinc-200 bg-surface text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card h-64 animate-pulse p-6" />
              ))}
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="card mt-6">
              <EmptyState
                icon={<GraduationCap className="h-5 w-5" />}
                title="ยังไม่มีหลักสูตรที่เปิดรับสมัครในขณะนี้"
                description="สามารถติดตามข่าวการฝึกอบรมด้านล่าง หรือสมัครสมาชิกไว้ล่วงหน้าเพื่อรับสิทธิ์ลงทะเบียนทันทีที่เปิดรอบใหม่"
                action={
                  <ButtonLink href="/register" variant="primary">
                    สมัครสมาชิก TMRDA
                  </ButtonLink>
                }
              />
            </div>
          ) : (
            <>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {paginatedCourses.map((c) => (
                <article
                  key={c.id}
                  className="card group flex flex-col justify-between p-6 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge tone="red" dot>
                        {c.branch_name || 'มาตรฐานฝีมือแรงงาน'}
                      </Badge>
                      {c.level_name && <Badge tone="neutral">{c.level_name}</Badge>}
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-zinc-950 group-hover:text-brand-600">
                      {c.course_name}
                    </h3>
                    {c.course_name_en && (
                      <div className="mt-0.5 text-xs text-zinc-400">{c.course_name_en}</div>
                    )}
                    {c.description && (
                      <p className="mt-2.5 line-clamp-3 text-sm text-zinc-500">{c.description}</p>
                    )}

                    <dl className="mt-5 space-y-2 border-t border-zinc-100 pt-4 text-xs text-zinc-600">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-3.5 w-3.5 text-brand-500" />
                        <span>{thaiDateRange(c.startswith_date, c.endswith_date)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-zinc-400" />
                        <span>{c.traning_hours || 0} ชั่วโมง</span>
                      </div>
                      {c.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                          <span>{c.location}</span>
                        </div>
                      )}
                      {c.limit_course > 0 && (
                        <div className="flex items-center gap-2">
                          <Users className="h-3.5 w-3.5 text-zinc-400" />
                          <span>รับจำนวน {c.limit_course} ที่นั่ง</span>
                        </div>
                      )}
                    </dl>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-4">
                    <span className="truncate text-xs text-zinc-400">{c.agency_name || 'ศูนย์สอบ SKNTC'}</span>
                    <Link
                      href={user ? '/courses' : '/register'}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
                    >
                      ลงทะเบียนอบรม
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
            <Pagination
              totalItems={filteredCourses.length}
              page={page}
              pageSize={pageSize}
              pageSizeOptions={[6, 9, 18, 36]}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              unit="หลักสูตร"
              className="mt-6"
            />
            </>
          )}
        </section>

        {/* Training Blog / Highlights */}
        <section className="border-t border-zinc-200/70 pt-12">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="border-l-4 border-brand-600 pl-3.5">
              <h2 className="font-display text-xl font-semibold sm:text-2xl">
                ข่าวสารและโครงการฝึกอบรม ({trainingPosts.length})
              </h2>
            </div>
            <ButtonLink href="/blog?category=training" variant="ghost" iconRight={<ArrowRight className="h-4 w-4" />}>
              ดูข่าวการฝึกอบรมทั้งหมด
            </ButtonLink>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {trainingPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${encodeURIComponent(post.slug)}`}
                className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift"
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
                  <h3 className="mt-1.5 line-clamp-2 font-display text-base font-semibold text-zinc-950 group-hover:text-brand-600">
                    {post.title}
                  </h3>
                  {post.excerpt && <p className="mt-2 line-clamp-2 text-sm text-zinc-500">{post.excerpt}</p>}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
