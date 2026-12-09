'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Download,
  ExternalLink,
  Eye,
  FileDown,
  FileText,
  FolderOpen,
  Search,
  X,
} from 'lucide-react';
import SiteShell from '@/components/public/SiteShell';
import Pagination from '@/components/public/Pagination';
import { Badge, Button, EmptyState, Input } from '@/components/ui';
import { thaiDate } from '@/lib/format';
import { siteDocs } from '@/lib/site-api';
import { DEFAULT_DOCUMENTS } from '@/lib/site-defaults';
import { DOC_CATEGORY_META, type DocCategory, type SiteDocument } from '@/lib/site-types';

const CATEGORIES: ('all' | DocCategory)[] = ['all', 'competency', 'dsd', 'btech', 'other'];

function KnowledgeContent() {
  const params = useSearchParams();
  const initialCat = (params.get('category') as 'all' | DocCategory) || 'all';
  const [docs, setDocs] = useState<SiteDocument[]>(DEFAULT_DOCUMENTS);
  const [category, setCategory] = useState<'all' | DocCategory>(
    CATEGORIES.includes(initialCat) ? initialCat : 'all'
  );
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [previewDoc, setPreviewDoc] = useState<SiteDocument | null>(null);

  useEffect(() => {
    setPage(1);
  }, [category, query]);

  useEffect(() => {
    siteDocs
      .list({ publishedOnly: true })
      .then(setDocs)
      .catch(() => setDocs(DEFAULT_DOCUMENTS));
  }, []);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: docs.length, competency: 0, dsd: 0, btech: 0, other: 0 };
    for (const d of docs) map[d.category] = (map[d.category] || 0) + 1;
    return map;
  }, [docs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return docs.filter((d) => {
      if (category !== 'all' && d.category !== category) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        (d.description || '').toLowerCase().includes(q) ||
        (d.file_name || '').toLowerCase().includes(q)
      );
    });
  }, [docs, category, query]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const handleDownload = (doc: SiteDocument) => {
    siteDocs.trackDownload(doc.id);
    setDocs((prev) =>
      prev.map((x) => (x.id === doc.id ? { ...x, download_count: (x.download_count || 0) + 1 } : x))
    );
  };

  return (
    <SiteShell>
      {/* Header */}
      <section className="border-b border-zinc-200/80 bg-surface py-10">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="border-l-4 border-brand-600 pl-4">
            <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              คลังความรู้และศูนย์ดาวน์โหลดเอกสาร PDF
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-zinc-500 sm:text-base">
              รวมเอกสาร คู่มือการสอบ มาตรฐานฝีมือแรงงาน แบบฟอร์ม และหลักสูตรสำหรับดาวน์โหลดฟรี แยกตามหมวดหมู่ชัดเจน
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        {/* 3 Core Category Pillar Cards (from WordPress) */}
        <div className="grid gap-4 md:grid-cols-3">
          {(['competency', 'dsd', 'btech'] as DocCategory[]).map((cat) => {
            const meta = DOC_CATEGORY_META[cat];
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(active ? 'all' : cat)}
                className={`card flex items-start gap-4 p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lift ${
                  active ? 'border-brand-500 ring-2 ring-brand-500/20' : ''
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={meta.image}
                  alt={meta.label}
                  className="h-14 w-14 shrink-0 rounded-xl border border-zinc-200 bg-white object-contain p-1.5"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={active ? 'red' : 'neutral'}>{counts[cat] || 0} ไฟล์</Badge>
                    {active && <span className="text-[0.6875rem] font-semibold text-brand-600">กำลังกรอง</span>}
                  </div>
                  <h2 className="mt-2 font-display text-sm font-semibold text-zinc-950">{meta.label}</h2>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-500">{meta.description}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const label = cat === 'all' ? 'เอกสารทั้งหมด' : DOC_CATEGORY_META[cat].shortLabel;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    category === cat
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'border border-zinc-200 bg-surface text-zinc-600 hover:bg-zinc-50'
                  }`}
                >
                  {label} ({counts[cat] || 0})
                </button>
              );
            })}
          </div>
          <div className="w-full sm:w-80">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาชื่อเอกสาร คู่มือ PDF…"
              leading={<Search className="h-4 w-4" />}
            />
          </div>
        </div>

        {/* Document Download List */}
        {filtered.length === 0 ? (
          <div className="card mt-6">
            <EmptyState
              icon={<FolderOpen className="h-5 w-5" />}
              title="ไม่พบเอกสารในหมวดนี้"
              description="ลองเลือกหมวดหมู่อื่น หรือล้างคำค้นหาเพื่อดูเอกสารทั้งหมด"
            />
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {paginated.map((doc) => {
              const meta = DOC_CATEGORY_META[doc.category] || DOC_CATEGORY_META.other;
              const isPdf =
                (doc.file_type || '').toUpperCase() === 'PDF' || doc.file_url.toLowerCase().endsWith('.pdf');

              return (
                <div
                  key={doc.id}
                  className="card flex flex-col gap-4 p-5 transition hover:border-brand-200 hover:shadow-lift sm:flex-row sm:items-center"
                >
                  {/* PDF Icon */}
                  <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-200/70">
                    <FileText className="h-6 w-6" />
                    <span className="mt-0.5 text-[0.625rem] font-bold uppercase tracking-wider">
                      {doc.file_type || 'PDF'}
                    </span>
                  </div>

                  {/* Metadata */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="neutral">{meta.shortLabel}</Badge>
                      {doc.file_size && (
                        <span className="text-xs text-zinc-400 tabular">{doc.file_size}</span>
                      )}
                      {doc.created_at && (
                        <span className="text-xs text-zinc-400">อัปเดต {thaiDate(doc.created_at)}</span>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-400 tabular">
                        <FileDown className="h-3.5 w-3.5" />
                        ดาวน์โหลดแล้ว {doc.download_count || 0} ครั้ง
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-zinc-950">
                      {doc.title}
                    </h3>
                    {doc.description && (
                      <p className="mt-1 text-sm text-zinc-500">{doc.description}</p>
                    )}
                    {doc.file_name && (
                      <div className="mt-1.5 font-mono text-[0.75rem] text-zinc-400">{doc.file_name}</div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {isPdf && (
                      <Button
                        variant="outline"
                        size="sm"
                        icon={<Eye className="h-4 w-4" />}
                        onClick={() => setPreviewDoc(doc)}
                      >
                        เปิดดู
                      </Button>
                    )}
                    <a
                      href={doc.file_url}
                      target="_blank"
                      rel="noreferrer"
                      download={doc.file_name || undefined}
                      onClick={() => handleDownload(doc)}
                      className="inline-flex h-9 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-brand-700 active:scale-[0.98]"
                    >
                      <Download className="h-4 w-4" />
                      ดาวน์โหลด
                    </a>
                  </div>
                </div>
              );
            })}

            <Pagination
              totalItems={filtered.length}
              page={page}
              pageSize={pageSize}
              pageSizeOptions={[10, 20, 50, 100]}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              unit="เอกสาร"
              className="mt-6"
            />
          </div>
        )}
      </div>

      {/* Inline PDF Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setPreviewDoc(null)} />
          <div className="relative flex h-[85vh] w-full max-w-5xl animate-scale-in flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-surface shadow-pop">
            <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-5 py-3.5">
              <div className="min-w-0">
                <h3 className="truncate font-display text-base font-semibold">{previewDoc.title}</h3>
                <p className="truncate text-xs text-zinc-500">{previewDoc.file_name || previewDoc.file_url}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewDoc.file_url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => handleDownload(previewDoc)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-600 px-3 text-xs font-medium text-white hover:bg-brand-700"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  เปิดแท็บใหม่ / โหลด
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100"
                  aria-label="ปิดตัวอย่างเอกสาร"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-zinc-100">
              {previewDoc.file_url.toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={previewDoc.file_url}
                  title={previewDoc.title}
                  className="h-full w-full border-0"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewDoc.file_url}
                    alt={previewDoc.title}
                    className="max-h-[55vh] rounded-xl border border-zinc-200 bg-white object-contain p-2 shadow-card"
                  />
                  <p className="text-xs text-zinc-500">
                    ตัวอย่างไฟล์เอกสาร (ผู้ดูแลระบบสามารถอัปโหลดไฟล์ PDF จริงแทนที่ได้ในหน้าจัดการเว็บไซต์)
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </SiteShell>
  );
}

export default function KnowledgePage() {
  return (
    <Suspense fallback={<SiteShell><div className="mx-auto max-w-[1280px] p-12 text-center text-sm text-zinc-400">กำลังโหลดคลังความรู้…</div></SiteShell>}>
      <KnowledgeContent />
    </Suspense>
  );
}
