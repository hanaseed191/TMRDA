'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

function getPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('ellipsis');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export default function Pagination({
  totalItems,
  page,
  pageSize,
  pageSizeOptions = [10, 20, 50],
  onPageChange,
  onPageSizeChange,
  unit = 'รายการ',
  className,
}: {
  totalItems: number;
  page: number;
  pageSize: number;
  pageSizeOptions?: number[];
  onPageChange: (nextPage: number) => void;
  onPageSizeChange: (nextSize: number) => void;
  unit?: string;
  className?: string;
}) {
  if (totalItems === 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const from = (safePage - 1) * pageSize + 1;
  const to = Math.min(totalItems, safePage * pageSize);
  const pages = getPageNumbers(safePage, totalPages);

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 bg-surface px-4 py-3 text-sm sm:flex-row sm:px-5',
        className
      )}
    >
      {/* Summary & Per-page selector */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-zinc-500 sm:justify-start">
        <span className="tabular">
          แสดง <strong className="font-semibold text-zinc-900">{from}–{to}</strong> จากทั้งหมด{' '}
          <strong className="font-semibold text-zinc-900">{totalItems}</strong> {unit}
        </span>

        <label className="inline-flex items-center gap-2">
          <span>แสดงต่อหน้า</span>
          <select
            value={pageSize}
            onChange={(e) => {
              onPageSizeChange(Number(e.target.value));
              onPageChange(1);
            }}
            className="h-8 cursor-pointer rounded-lg border border-zinc-200 bg-canvas px-2 text-xs font-medium text-zinc-800 focus:border-brand-500 focus:outline-none"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Page buttons */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-surface px-2.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="หน้าก่อนหน้า"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">ก่อนหน้า</span>
        </button>

        {pages.map((p, idx) =>
          p === 'ellipsis' ? (
            <span key={`e-${idx}`} className="px-1.5 text-xs text-zinc-400">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === safePage ? 'page' : undefined}
              className={cn(
                'inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-medium tabular transition',
                p === safePage
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'border border-transparent text-zinc-600 hover:border-zinc-200 hover:bg-zinc-50'
              )}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-surface px-2.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="หน้าถัดไป"
        >
          <span className="hidden sm:inline">ถัดไป</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
