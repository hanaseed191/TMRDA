'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Calendar, Newspaper, Search, UserRound } from 'lucide-react';
import SiteShell from '@/components/public/SiteShell';
import Pagination from '@/components/public/Pagination';
import { Badge, EmptyState, Input } from '@/components/ui';
import { thaiDate } from '@/lib/format';
import { sitePosts } from '@/lib/site-api';
import { DEFAULT_POSTS } from '@/lib/site-defaults';
import { POST_CATEGORY_LABEL, type PostCategory, type SitePost } from '@/lib/site-types';

const TABS: { key: 'all' | PostCategory; label: string }[] = [
  { key: 'all', label: 'ทั้งหมด' },
  { key: 'training', label: 'การฝึกอบรม' },
  { key: 'news', label: 'ประชาสัมพันธ์' },
  { key: 'article', label: 'บทความและข่าวสาร' },
];

function BlogContent() {
  const params = useSearchParams();
  const initialCat = (params.get('category') as 'all' | PostCategory) || 'all';
  const [posts, setPosts] = useState<SitePost[]>(DEFAULT_POSTS);
  const [category, setCategory] = useState<'all' | PostCategory>(
    TABS.some((t) => t.key === initialCat) ? initialCat : 'all'
  );
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);

  useEffect(() => {
    setPage(1);
  }, [category, query]);

  useEffect(() => {
    sitePosts
      .list({ publishedOnly: true })
      .then(setPosts)
      .catch(() => setPosts(DEFAULT_POSTS));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        (p.excerpt || '').toLowerCase().includes(q) ||
        (p.content || '').toLowerCase().includes(q)
      );
    });
  }, [posts, category, query]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  return (
    <SiteShell>
      <section className="border-b border-zinc-200/80 bg-surface py-10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="border-l-4 border-brand-600 pl-4">
            <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              บทความ ข่าวสาร และประชาสัมพันธ์
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-zinc-500 sm:text-base">
              ติดตามข่าวสารการฝึกอบรม กิจกรรมศูนย์ทดสอบ ประกาศสำคัญ และบทความพัฒนาทักษะวิชาชีพจาก TMRDA
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        {/* Filter Bar */}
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
              placeholder="ค้นหาบทความหรือข่าวสาร…"
              leading={<Search className="h-4 w-4" />}
            />
          </div>
        </div>

        {/* Posts Grid */}
        {filtered.length === 0 ? (
          <div className="card mt-8">
            <EmptyState
              icon={<Newspaper className="h-5 w-5" />}
              title="ไม่พบบทความที่ตรงกับคำค้นหา"
              description="ลองเปลี่ยนหมวดหมู่หรือคำค้นหาใหม่อีกครั้ง"
            />
          </div>
        ) : (
          <>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {paginated.map((post) => (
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
                    <Badge
                      tone={post.category === 'training' ? 'red' : post.category === 'news' ? 'blue' : 'violet'}
                      className="bg-surface/95 backdrop-blur-sm"
                    >
                      {POST_CATEGORY_LABEL[post.category]}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-3 text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {thaiDate(post.published_at)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <UserRound className="h-3.5 w-3.5" />
                      {post.author_name || 'TMRDA'}
                    </span>
                  </div>
                  <h2 className="mt-2 line-clamp-2 font-display text-base font-semibold text-zinc-950 transition group-hover:text-brand-600">
                    {post.title}
                  </h2>
                  {post.excerpt && (
                    <p className="mt-2 line-clamp-3 flex-1 text-sm text-zinc-500">{post.excerpt}</p>
                  )}
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-600">
                    อ่านรายละเอียด
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <Pagination
            totalItems={filtered.length}
            page={page}
            pageSize={pageSize}
            pageSizeOptions={[6, 9, 18, 36]}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            unit="บทความ"
            className="mt-8"
          />
          </>
        )}
      </div>
    </SiteShell>
  );
}

export default function BlogPage() {
  return (
    <Suspense fallback={<SiteShell><div className="mx-auto max-w-[1280px] p-12 text-center text-sm text-zinc-400">กำลังโหลด…</div></SiteShell>}>
      <BlogContent />
    </Suspense>
  );
}
