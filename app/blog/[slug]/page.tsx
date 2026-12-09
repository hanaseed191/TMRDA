'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, Newspaper, UserRound } from 'lucide-react';
import SiteShell from '@/components/public/SiteShell';
import { Badge, ButtonLink, EmptyState } from '@/components/ui';
import { thaiDate } from '@/lib/format';
import { sitePosts } from '@/lib/site-api';
import { POST_CATEGORY_LABEL, type SitePost } from '@/lib/site-types';

export default function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<SitePost | null>(null);
  const [related, setRelated] = useState<SitePost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    Promise.all([
      sitePosts.getBySlug(slug).catch(() => null),
      sitePosts.list({ publishedOnly: true }).catch(() => [] as SitePost[]),
    ]).then(([p, all]) => {
      setPost(p);
      setRelated(all.filter((x) => x.slug !== (p?.slug || slug)).slice(0, 3));
      setLoading(false);
    });
  }, [slug]);

  return (
    <SiteShell>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition hover:text-zinc-900"
        >
          <ArrowLeft className="h-4 w-4" />
          กลับไปหน้าบทความและข่าวสาร
        </Link>

        {loading ? (
          <div className="card mt-6 h-96 animate-pulse p-8" />
        ) : !post ? (
          <div className="card mt-6">
            <EmptyState
              icon={<Newspaper className="h-5 w-5" />}
              title="ไม่พบบทความนี้"
              description="บทความอาจถูกย้ายหรือยังไม่ได้เผยแพร่"
              action={<ButtonLink href="/blog">กลับหน้ารวมบทความ</ButtonLink>}
            />
          </div>
        ) : (
          <article className="card mt-6 overflow-hidden">
            {post.cover_url && (
              <div className="aspect-[16/9] w-full overflow-hidden bg-ink-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={post.cover_url} alt={post.title} className="h-full w-full object-cover" />
              </div>
            )}
            <div className="p-6 sm:p-10">
              <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                <Badge tone={post.category === 'training' ? 'red' : post.category === 'news' ? 'blue' : 'violet'}>
                  {POST_CATEGORY_LABEL[post.category]}
                </Badge>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {thaiDate(post.published_at, { full: true })}
                </span>
                <span className="inline-flex items-center gap-1">
                  <UserRound className="h-3.5 w-3.5" />
                  {post.author_name || 'TMRDA'}
                </span>
              </div>

              <h1 className="mt-4 font-display text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">
                {post.title}
              </h1>

              {post.excerpt && (
                <p className="mt-4 rounded-xl border-l-4 border-brand-500 bg-zinc-50 px-4 py-3 text-sm font-medium text-zinc-700">
                  {post.excerpt}
                </p>
              )}

              <div className="mt-6 space-y-4 whitespace-pre-line text-[0.96875rem] leading-relaxed text-zinc-700">
                {post.content || post.excerpt}
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-6">
                <ButtonLink href="/training" variant="primary" iconRight={<ArrowRight className="h-4 w-4" />}>
                  ดูหลักสูตรฝึกอบรมและสมัครเรียน
                </ButtonLink>
                <ButtonLink href="/contact" variant="outline">
                  ติดต่อสอบถามศูนย์สอบ
                </ButtonLink>
              </div>
            </div>
          </article>
        )}

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-lg font-semibold">บทความและข่าวสารอื่น ๆ</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/blog/${encodeURIComponent(r.slug)}`}
                  className="card group overflow-hidden p-4 transition hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <div className="text-[0.6875rem] font-semibold text-brand-600">
                    {POST_CATEGORY_LABEL[r.category]}
                  </div>
                  <div className="mt-1 line-clamp-2 font-display text-sm font-semibold text-zinc-900 group-hover:text-brand-600">
                    {r.title}
                  </div>
                  <div className="mt-2 text-xs text-zinc-400">{thaiDate(r.published_at)}</div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteShell>
  );
}
