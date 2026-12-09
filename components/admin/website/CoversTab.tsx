'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, ImagePlus, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import {
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Field,
  Input,
  Switch,
  Textarea,
  useConfirm,
} from '@/components/ui';
import { errorMessage } from '@/lib/format';
import { siteCovers, uploadSiteAsset } from '@/lib/site-api';
import type { SiteCover } from '@/lib/site-types';

const EMPTY: Partial<SiteCover> = {
  badge: 'TMRDA · SKNTC',
  title: '',
  subtitle: '',
  cta_label: 'ดูหัวข้ออบรม',
  cta_href: '/training',
  image_url: '',
  sort_order: 1,
  is_active: true,
};

export default function CoversTab({
  items,
  disabled,
  onChanged,
}: {
  items: SiteCover[];
  disabled?: boolean;
  onChanged: () => void;
}) {
  const confirm = useConfirm();
  const [editing, setEditing] = useState<Partial<SiteCover> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openNew = () => setEditing({ ...EMPTY, sort_order: items.length + 1 });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const up = await uploadSiteAsset('covers', file);
      setEditing({ ...editing, image_url: up.url });
      toast.success('อัปโหลดภาพปกเรียบร้อย');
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
      toast.error('กรุณากรอกหัวข้อภาพปก');
      return;
    }
    setSaving(true);
    try {
      await siteCovers.save(editing);
      toast.success(editing.id ? 'บันทึกภาพปกแล้ว' : 'เพิ่มภาพปกใหม่แล้ว');
      setEditing(null);
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item: SiteCover) => {
    try {
      await siteCovers.save({ ...item, is_active: !item.is_active });
      toast.success(item.is_active ? 'ซ่อนภาพปกแล้ว' : 'แสดงภาพปกแล้ว');
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handleRemove = async (item: SiteCover) => {
    const ok = await confirm({
      title: 'ลบภาพปกนี้?',
      description: `ต้องการลบภาพปก “${item.title}” ออกจากหน้าแรกหรือไม่`,
      confirmLabel: 'ลบภาพปก',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await siteCovers.remove(item.id);
      toast.success('ลบภาพปกแล้ว');
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">ภาพปกสไลด์หน้าแรก (Hero Covers)</h2>
          <p className="text-sm text-zinc-500">เพิ่ม แก้ไข เรียงลำดับ และอัปโหลดภาพปกสำหรับสไลด์ด้านบนของหน้าเว็บไซต์หลัก</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={openNew} disabled={disabled}>
          เพิ่มภาพปกใหม่
        </Button>
      </div>

      {items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ImagePlus className="h-5 w-5" />}
            title="ยังไม่มีภาพปกในระบบ"
            description="กดปุ่ม “เพิ่มภาพปกใหม่” เพื่ออัปโหลดภาพปกสไลด์หน้าแรก"
            action={
              <Button icon={<Plus className="h-4 w-4" />} onClick={openNew} disabled={disabled}>
                เพิ่มภาพปกแรก
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => (
            <Card key={c.id} className="overflow-hidden">
              <div className="relative aspect-[16/9] bg-ink-950">
                {c.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.image_url} alt={c.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-ink-400">ไม่มีรูปภาพ</div>
                )}
                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  <Badge tone="dark">ลำดับ {c.sort_order}</Badge>
                  <Badge tone={c.is_active ? 'green' : 'neutral'}>
                    {c.is_active ? 'แสดงหน้าเว็บ' : 'ซ่อนอยู่'}
                  </Badge>
                </div>
              </div>
              <div className="space-y-2 p-4">
                {c.badge && <div className="text-[0.6875rem] font-semibold uppercase tracking-wider text-brand-600">{c.badge}</div>}
                <h3 className="line-clamp-2 font-display text-sm font-semibold text-zinc-950">{c.title}</h3>
                {c.subtitle && <p className="line-clamp-2 text-xs text-zinc-500">{c.subtitle}</p>}
                <div className="flex items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                  <span className="truncate text-xs text-zinc-400">{c.cta_label} → {c.cta_href}</span>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      title={c.is_active ? 'ซ่อน' : 'แสดง'}
                      onClick={() => handleToggle(c)}
                      disabled={disabled}
                    >
                      {c.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-zinc-400" />}
                    </Button>
                    <Button variant="ghost" size="icon-sm" title="แก้ไข" onClick={() => setEditing(c)} disabled={disabled}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon-sm" title="ลบ" onClick={() => handleRemove(c)} disabled={disabled}>
                      <Trash2 className="h-4 w-4 text-brand-600" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'แก้ไขภาพปก' : 'เพิ่มภาพปกใหม่'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>
              ยกเลิก
            </Button>
            <Button onClick={handleSave} loading={saving}>
              บันทึกภาพปก
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="ป้ายกำกับด้านบน (Badge)">
                {(id) => (
                  <Input
                    id={id}
                    value={editing.badge || ''}
                    onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                    placeholder="เช่น TMRDA · SKNTC TESTING CENTER"
                  />
                )}
              </Field>
              <Field label="ลำดับการแสดงผล">
                {(id) => (
                  <Input
                    id={id}
                    type="number"
                    value={editing.sort_order ?? 1}
                    onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                  />
                )}
              </Field>
            </div>

            <Field label="หัวข้อหลักบนภาพปก" required>
              {(id) => (
                <Input
                  id={id}
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="เช่น ศูนย์ฝึกอบรมและทดสอบมาตรฐานฝีมือแรงงาน..."
                />
              )}
            </Field>

            <Field label="คำอธิบายสั้น">
              {(id) => (
                <Textarea
                  id={id}
                  rows={3}
                  value={editing.subtitle || ''}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                  placeholder="ข้อความรองใต้หัวข้อหลัก"
                />
              )}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="ข้อความปุ่มกด (CTA)">
                {(id) => (
                  <Input
                    id={id}
                    value={editing.cta_label || ''}
                    onChange={(e) => setEditing({ ...editing, cta_label: e.target.value })}
                    placeholder="ดูหัวข้ออบรม"
                  />
                )}
              </Field>
              <Field label="ลิงก์ปลายทาง">
                {(id) => (
                  <Input
                    id={id}
                    value={editing.cta_href || ''}
                    onChange={(e) => setEditing({ ...editing, cta_href: e.target.value })}
                    placeholder="/training, /knowledge, /mou, /register"
                  />
                )}
              </Field>
            </div>

            <Field label="รูปภาพปก (อัปโหลดหรือวาง URL)">
              {(id) => (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    <Input
                      id={id}
                      className="flex-1"
                      value={editing.image_url || ''}
                      onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                      placeholder="https://... หรือ /site/covers/cover-1.jpg"
                    />
                    <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 bg-surface px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-50">
                      <Upload className="h-4 w-4" />
                      {uploading ? 'กำลังอัปโหลด…' : 'อัปโหลดรูป'}
                      <input type="file" accept="image/*" className="sr-only" onChange={handleUpload} disabled={uploading} />
                    </label>
                  </div>
                  {editing.image_url && (
                    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-ink-950">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={editing.image_url} alt="preview" className="h-40 w-full object-cover" />
                    </div>
                  )}
                </div>
              )}
            </Field>

            <Switch
              checked={editing.is_active ?? true}
              onChange={(v) => setEditing({ ...editing, is_active: v })}
              label="เปิดแสดงบนหน้าแรก"
              description="ปิดเพื่อเก็บไว้เป็นแบบร่างโดยไม่ลบออก"
            />
          </div>
        )}
      </Dialog>
    </div>
  );
}
