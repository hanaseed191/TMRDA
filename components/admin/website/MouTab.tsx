'use client';

import React, { useState } from 'react';
import { Building2, Handshake, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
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
  Textarea,
  useConfirm,
} from '@/components/ui';
import { errorMessage } from '@/lib/format';
import { siteMou, uploadSiteAsset } from '@/lib/site-api';
import { MOU_CATEGORY_LABEL, type MouCategory, type SiteMouPartner } from '@/lib/site-types';

const EMPTY: Partial<SiteMouPartner> = {
  name: '',
  category: 'company',
  description: '',
  logo_url: '',
  website_url: '',
  mou_year: String(new Date().getFullYear() + 543),
  sort_order: 1,
  is_active: true,
};

export default function MouTab({
  items,
  disabled,
  onChanged,
}: {
  items: SiteMouPartner[];
  disabled?: boolean;
  onChanged: () => void;
}) {
  const confirm = useConfirm();
  const [editing, setEditing] = useState<Partial<SiteMouPartner> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openNew = () => setEditing({ ...EMPTY, sort_order: items.length + 1 });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const up = await uploadSiteAsset('mou', file);
      setEditing({ ...editing, logo_url: up.url });
      toast.success('อัปโหลดโลโก้เรียบร้อย');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    if (!editing) return;
    if (!editing.name?.trim()) {
      toast.error('กรุณากรอกชื่อบริษัท / องค์กร');
      return;
    }
    setSaving(true);
    try {
      await siteMou.save(editing);
      toast.success(editing.id ? 'บันทึกข้อมูล MOU แล้ว' : 'เพิ่มองค์กรพันธมิตรแล้ว');
      setEditing(null);
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (m: SiteMouPartner) => {
    const ok = await confirm({
      title: 'ลบพันธมิตร MOU นี้?',
      description: `ต้องการลบ “${m.name}” ออกจากรายการ MOU หรือไม่`,
      confirmLabel: 'ลบรายการ',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await siteMou.remove(m.id);
      toast.success('ลบรายการ MOU แล้ว');
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">MOU Training &amp; Company</h2>
          <p className="text-sm text-zinc-500">จัดการรายชื่อและโลโก้สถานประกอบการ สถาบันการศึกษา และหน่วยงานที่ร่วมลงนาม MOU</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={openNew} disabled={disabled}>
          เพิ่มองค์กรพันธมิตร
        </Button>
      </div>

      {items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Handshake className="h-5 w-5" />}
            title="ยังไม่มีข้อมูลพันธมิตร MOU"
            description="กดปุ่ม “เพิ่มองค์กรพันธมิตร” เพื่ออัปโหลดโลโก้และรายละเอียดบริษัท"
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((m) => (
            <Card key={m.id} className="flex flex-col justify-between p-4">
              <div>
                <div className="flex h-24 items-center justify-center rounded-xl bg-white p-3 ring-1 ring-zinc-100">
                  {m.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.logo_url} alt={m.name} className="max-h-20 max-w-full object-contain" />
                  ) : (
                    <Building2 className="h-8 w-8 text-zinc-300" />
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between gap-1">
                  <Badge tone={m.category === 'company' ? 'red' : m.category === 'institution' ? 'blue' : 'green'}>
                    {MOU_CATEGORY_LABEL[m.category]}
                  </Badge>
                  <Badge tone={m.is_active ? 'green' : 'neutral'}>{m.is_active ? 'แสดง' : 'ซ่อน'}</Badge>
                </div>
                <h3 className="mt-2 line-clamp-1 font-display text-sm font-semibold text-zinc-950">{m.name}</h3>
                {m.description && <p className="mt-1 line-clamp-2 text-xs text-zinc-500">{m.description}</p>}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-xs text-zinc-400">
                <span>ลำดับ {m.sort_order}{m.mou_year ? ` · ปี ${m.mou_year}` : ''}</span>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => setEditing(m)} disabled={disabled}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => handleRemove(m)} disabled={disabled}>
                    <Trash2 className="h-4 w-4 text-brand-600" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'แก้ไขข้อมูล MOU' : 'เพิ่มองค์กรพันธมิตร MOU'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>
              ยกเลิก
            </Button>
            <Button onClick={handleSave} loading={saving}>
              บันทึกข้อมูล
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <Field label="ชื่อบริษัท / สถานประกอบการ / องค์กร" required>
              {(id) => (
                <Input
                  id={id}
                  value={editing.name || ''}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="เช่น บริษัท ... จำกัด"
                />
              )}
            </Field>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="ประเภทองค์กร">
                {(id) => (
                  <Select
                    id={id}
                    value={editing.category || 'company'}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value as MouCategory })}
                  >
                    <option value="company">สถานประกอบการ</option>
                    <option value="institution">สถาบันการศึกษา</option>
                    <option value="government">หน่วยงานภาครัฐ</option>
                  </Select>
                )}
              </Field>
              <Field label="ปี พ.ศ. ที่ลงนาม MOU">
                {(id) => (
                  <Input
                    id={id}
                    value={editing.mou_year || ''}
                    onChange={(e) => setEditing({ ...editing, mou_year: e.target.value })}
                    placeholder="2568"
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

            <Field label="โลโก้องค์กร (อัปโหลดหรือวาง URL)">
              {(id) => (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    <Input
                      id={id}
                      className="flex-1"
                      value={editing.logo_url || ''}
                      onChange={(e) => setEditing({ ...editing, logo_url: e.target.value })}
                      placeholder="https://... หรือ /site/mou/mou-01.jpg"
                    />
                    <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 bg-surface px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-50">
                      <Upload className="h-4 w-4" />
                      {uploading ? 'กำลังอัปโหลด…' : 'อัปโหลดโลโก้'}
                      <input type="file" accept="image/*" className="sr-only" onChange={handleUpload} disabled={uploading} />
                    </label>
                  </div>
                  {editing.logo_url && (
                    <div className="flex h-24 items-center justify-center rounded-xl border border-zinc-200 bg-white p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={editing.logo_url} alt="logo" className="max-h-20 object-contain" />
                    </div>
                  )}
                </div>
              )}
            </Field>

            <Field label="เว็บไซต์ (ถ้ามี)">
              {(id) => (
                <Input
                  id={id}
                  value={editing.website_url || ''}
                  onChange={(e) => setEditing({ ...editing, website_url: e.target.value })}
                  placeholder="https://example.com"
                />
              )}
            </Field>

            <Field label="รายละเอียดความร่วมมือ">
              {(id) => (
                <Textarea
                  id={id}
                  rows={3}
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  placeholder="เช่น ความร่วมมือด้านการฝึกอบรมระบบทวิภาคีและการทดสอบมาตรฐานฝีมือแรงงาน"
                />
              )}
            </Field>

            <Switch
              checked={editing.is_active ?? true}
              onChange={(v) => setEditing({ ...editing, is_active: v })}
              label="แสดงบนหน้าเว็บไซต์"
            />
          </div>
        )}
      </Dialog>
    </div>
  );
}
