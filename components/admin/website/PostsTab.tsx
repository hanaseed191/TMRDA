'use client';

import React, { useMemo, useState } from 'react';
import { ExternalLink, Newspaper, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import Pagination from '@/components/public/Pagination';
import {
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Field,
  Input,
  Select,
  Switch,
  Table,
  TD,
  TH,
  THead,
  TR,
  Textarea,
  useConfirm,
} from '@/components/ui';
import { errorMessage, thaiDate } from '@/lib/format';
import { sitePosts, slugify, uploadSiteAsset } from '@/lib/site-api';
import { POST_CATEGORY_LABEL, type PostCategory, type SitePost } from '@/lib/site-types';

const EMPTY: Partial<SitePost> = {
  title: '',
  slug: '',
  category: 'news',
  excerpt: '',
  content: '',
  cover_url: '',
  author_name: 'TMRDA',
  is_published: true,
};

export default function PostsTab({
  items,
  disabled,
  onChanged,
}: {
  items: SitePost[];
  disabled?: boolean;
  onChanged: () => void;
}) {
  const confirm = useConfirm();
  const [editing, setEditing] = useState<Partial<SitePost> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, page, pageSize]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const up = await uploadSiteAsset('posts', file);
      setEditing({ ...editing, cover_url: up.url });
      toast.success('อัปโหลดภาพปกบทความเรียบร้อย');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    if (!editing) return;
    if (!editing.title?.trim()) {
      toast.error('กรุณากรอกหัวข้อบทความ');
      return;
    }
    setSaving(true);
    try {
      await sitePosts.save({
        ...editing,
        slug: editing.slug?.trim() || slugify(editing.title),
      });
      toast.success(editing.id ? 'บันทึกบทความแล้ว' : 'สร้างบทความใหม่แล้ว');
      setEditing(null);
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (post: SitePost) => {
    const ok = await confirm({
      title: 'ลบบทความนี้?',
      description: `ต้องการลบ “${post.title}” หรือไม่`,
      confirmLabel: 'ลบบทความ',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await sitePosts.remove(post.id);
      toast.success('ลบบทความแล้ว');
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">บทความ ข่าวการฝึกอบรม และประชาสัมพันธ์ (Blog)</h2>
          <p className="text-sm text-zinc-500">เขียนและเผยแพร่ข่าวสาร กิจกรรมการฝึกอบรม และบทความบนหน้าเว็บไซต์</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ ...EMPTY })} disabled={disabled}>
          เขียนบทความใหม่
        </Button>
      </div>

      {items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Newspaper className="h-5 w-5" />}
            title="ยังไม่มีบทความในระบบ"
            description="กดปุ่ม “เขียนบทความใหม่” เพื่อสร้างข่าวการฝึกอบรมหรือข่าวประชาสัมพันธ์"
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <THead>
              <TR>
                <TH>บทความ / ข่าวสาร</TH>
                <TH>หมวดหมู่</TH>
                <TH>วันที่เผยแพร่</TH>
                <TH>สถานะ</TH>
                <TH className="text-right">จัดการ</TH>
              </TR>
            </THead>
            <tbody>
              {paginated.map((p) => (
                <TR key={p.id}>
                  <TD>
                    <div className="flex items-center gap-3">
                      {p.cover_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.cover_url}
                          alt={p.title}
                          className="h-11 w-16 shrink-0 rounded-lg border border-zinc-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-400">
                          <Newspaper className="h-4 w-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="line-clamp-1 font-medium text-zinc-950">{p.title}</div>
                        <div className="line-clamp-1 text-xs text-zinc-400">/{p.slug}</div>
                      </div>
                    </div>
                  </TD>
                  <TD>
                    <Badge tone={p.category === 'training' ? 'red' : p.category === 'news' ? 'blue' : 'violet'}>
                      {POST_CATEGORY_LABEL[p.category]}
                    </Badge>
                  </TD>
                  <TD className="text-xs text-zinc-500">{thaiDate(p.published_at)}</TD>
                  <TD>
                    <Badge tone={p.is_published ? 'green' : 'neutral'} dot>
                      {p.is_published ? 'เผยแพร่' : 'ฉบับร่าง'}
                    </Badge>
                  </TD>
                  <TD className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <a
                        href={`/blog/${encodeURIComponent(p.slug)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                        title="ดูหน้าจริง"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <Button variant="ghost" size="icon-sm" onClick={() => setEditing(p)} disabled={disabled}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => handleRemove(p)} disabled={disabled}>
                        <Trash2 className="h-4 w-4 text-brand-600" />
                      </Button>
                    </div>
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      <Pagination
        totalItems={items.length}
        page={page}
        pageSize={pageSize}
        pageSizeOptions={[10, 20, 50]}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        unit="บทความ"
      />

      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'แก้ไขบทความ / ข่าวสาร' : 'เขียนบทความใหม่'}
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>
              ยกเลิก
            </Button>
            <Button onClick={handleSave} loading={saving}>
              บันทึกบทความ
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <Field label="หัวข้อบทความ / ข่าวสาร" required>
              {(id) => (
                <Input
                  id={id}
                  value={editing.title || ''}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setEditing({
                      ...editing,
                      title: nextTitle,
                      slug: editing.id ? editing.slug : slugify(nextTitle),
                    });
                  }}
                  placeholder="เช่น เปิดรับสมัครฝึกอบรม PLC Level 2 รุ่นที่ 1"
                />
              )}
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="หมวดหมู่">
                {(id) => (
                  <Select
                    id={id}
                    value={editing.category || 'news'}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value as PostCategory })}
                  >
                    <option value="training">การฝึกอบรม</option>
                    <option value="news">ประชาสัมพันธ์</option>
                    <option value="article">บทความและข่าวสาร</option>
                  </Select>
                )}
              </Field>
              <Field label="URL Slug">
                {(id) => (
                  <Input
                    id={id}
                    value={editing.slug || ''}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="training-plc-level-2"
                  />
                )}
              </Field>
              <Field label="ผู้เขียน / หน่วยงาน">
                {(id) => (
                  <Input
                    id={id}
                    value={editing.author_name || ''}
                    onChange={(e) => setEditing({ ...editing, author_name: e.target.value })}
                    placeholder="TMRDA"
                  />
                )}
              </Field>
            </div>

            <Field label="ภาพปกบทความ">
              {(id) => (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    <Input
                      id={id}
                      className="flex-1"
                      value={editing.cover_url || ''}
                      onChange={(e) => setEditing({ ...editing, cover_url: e.target.value })}
                      placeholder="https://... หรือ /site/covers/cover-2.jpg"
                    />
                    <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 bg-surface px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-50">
                      <Upload className="h-4 w-4" />
                      {uploading ? 'กำลังอัปโหลด…' : 'อัปโหลดรูป'}
                      <input type="file" accept="image/*" className="sr-only" onChange={handleUpload} disabled={uploading} />
                    </label>
                  </div>
                  {editing.cover_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={editing.cover_url} alt="preview" className="h-36 w-full rounded-xl border border-zinc-200 object-cover" />
                  )}
                </div>
              )}
            </Field>

            <Field label="คำโปรยสั้น (Excerpt)">
              {(id) => (
                <Textarea
                  id={id}
                  rows={2}
                  value={editing.excerpt || ''}
                  onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                  placeholder="สรุปเนื้อหาสั้น ๆ สำหรับแสดงบนการ์ดบทความ"
                />
              )}
            </Field>

            <Field label="เนื้อหาบทความ">
              {(id) => (
                <Textarea
                  id={id}
                  rows={8}
                  value={editing.content || ''}
                  onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                  placeholder="เขียนเนื้อหาข่าวสาร รายละเอียดการอบรม หรือบทความที่นี่..."
                />
              )}
            </Field>

            <Switch
              checked={editing.is_published ?? true}
              onChange={(v) => setEditing({ ...editing, is_published: v })}
              label="เผยแพร่บนเว็บไซต์ทันที"
            />
          </div>
        )}
      </Dialog>
    </div>
  );
}
