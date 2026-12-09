'use client';

import React, { useEffect, useState } from 'react';
import { Building2, History, MapPin, Plus, Save, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button, Card, CardHeader, Field, Input, Textarea } from '@/components/ui';
import { errorMessage } from '@/lib/format';
import { siteSettings, uploadSiteAsset } from '@/lib/site-api';
import type { InstitutionProfile } from '@/lib/site-types';

export default function InstitutionTab({
  profile,
  disabled,
  onSaved,
}: {
  profile: InstitutionProfile;
  disabled?: boolean;
  onSaved: (p: InstitutionProfile) => void;
}) {
  const [form, setForm] = useState<InstitutionProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<'logo_url' | 'campus_image_url' | null>(null);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleUpload = async (field: 'logo_url' | 'campus_image_url', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    try {
      const up = await uploadSiteAsset('institution', file);
      setForm((prev) => ({ ...prev, [field]: up.url }));
      toast.success('อัปโหลดรูปภาพเรียบร้อย');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploadingField(null);
      e.target.value = '';
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await siteSettings.save(form);
      toast.success('บันทึกข้อมูลสถานศึกษาเรียบร้อย');
      onSaved(saved);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const updateHighlight = (index: number, value: string) => {
    setForm((prev) => {
      const next = [...prev.about_center_highlights];
      next[index] = value;
      return { ...prev, about_center_highlights: next };
    });
  };

  const removeHighlight = (index: number) => {
    setForm((prev) => ({
      ...prev,
      about_center_highlights: prev.about_center_highlights.filter((_, i) => i !== index),
    }));
  };

  const updateMilestone = (index: number, key: 'year' | 'detail', value: string) => {
    setForm((prev) => {
      const next = [...prev.history_milestones];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, history_milestones: next };
    });
  };

  const removeMilestone = (index: number) => {
    setForm((prev) => ({
      ...prev,
      history_milestones: prev.history_milestones.filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">ปรับแต่งข้อมูลสถานศึกษา ศูนย์ทดสอบ และช่องทางติดต่อ</h2>
          <p className="text-sm text-zinc-500">
            แก้ไขข้อมูลที่แสดงในหน้าแรก หน้าข้อมูลสถานศึกษา (/about) หน้าติดต่อเรา (/contact) และส่วนท้ายเว็บไซต์
          </p>
        </div>
        <Button icon={<Save className="h-4 w-4" />} onClick={handleSave} loading={saving} disabled={disabled}>
          บันทึกข้อมูลทั้งหมด
        </Button>
      </div>

      {/* 1. Branding & About Center */}
      <Card>
        <CardHeader
          title="ข้อมูลหลักและเกี่ยวกับศูนย์ทดสอบ"
          description="ชื่อแบรนด์ คำโปรย โลโก้ ภาพอาคาร และจุดเด่นของศูนย์ทดสอบ"
          icon={<ShieldCheck className="h-4 w-4" />}
        />
        <div className="space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ชื่อเว็บไซต์ / แบรนด์">
              {(id) => (
                <Input
                  id={id}
                  value={form.site_name}
                  onChange={(e) => setForm({ ...form, site_name: e.target.value })}
                />
              )}
            </Field>
            <Field label="ชื่อสถานศึกษา">
              {(id) => (
                <Input
                  id={id}
                  value={form.institution_name}
                  onChange={(e) => setForm({ ...form, institution_name: e.target.value })}
                />
              )}
            </Field>
          </div>

          <Field label="คำอธิบายใต้ชื่อเว็บไซต์">
            {(id) => (
              <Input
                id={id}
                value={form.site_subtitle}
                onChange={(e) => setForm({ ...form, site_subtitle: e.target.value })}
              />
            )}
          </Field>

          <Field label="ข้อความแนะนำสั้น ๆ (Footer / Profile)">
            {(id) => (
              <Textarea
                id={id}
                rows={2}
                value={form.hero_tagline}
                onChange={(e) => setForm({ ...form, hero_tagline: e.target.value })}
              />
            )}
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="โลโก้ศูนย์สอบ">
              {(id) => (
                <div className="flex gap-2">
                  <Input
                    id={id}
                    className="flex-1"
                    value={form.logo_url}
                    onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                  />
                  <label className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-surface px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-50">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingField === 'logo_url' ? 'อัปโหลด…' : 'อัปโหลด'}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => handleUpload('logo_url', e)}
                      disabled={uploadingField !== null}
                    />
                  </label>
                </div>
              )}
            </Field>
            <Field label="ภาพอาคาร / ภาพสถานศึกษา">
              {(id) => (
                <div className="flex gap-2">
                  <Input
                    id={id}
                    className="flex-1"
                    value={form.campus_image_url}
                    onChange={(e) => setForm({ ...form, campus_image_url: e.target.value })}
                  />
                  <label className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-surface px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-50">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingField === 'campus_image_url' ? 'อัปโหลด…' : 'อัปโหลด'}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => handleUpload('campus_image_url', e)}
                      disabled={uploadingField !== null}
                    />
                  </label>
                </div>
              )}
            </Field>
          </div>

          <Field label="หัวข้อส่วนเกี่ยวกับศูนย์ทดสอบ">
            {(id) => (
              <Input
                id={id}
                value={form.about_center_title}
                onChange={(e) => setForm({ ...form, about_center_title: e.target.value })}
              />
            )}
          </Field>

          <Field label="รายละเอียดเกี่ยวกับศูนย์ทดสอบ">
            {(id) => (
              <Textarea
                id={id}
                rows={4}
                value={form.about_center_body}
                onChange={(e) => setForm({ ...form, about_center_body: e.target.value })}
              />
            )}
          </Field>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[0.8125rem] font-medium text-zinc-800">จุดเด่นของศูนย์ทดสอบ</label>
              <Button
                variant="outline"
                size="sm"
                icon={<Plus className="h-3.5 w-3.5" />}
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    about_center_highlights: [...prev.about_center_highlights, ''],
                  }))
                }
              >
                เพิ่มข้อ
              </Button>
            </div>
            {form.about_center_highlights.map((h, i) => (
              <div key={i} className="flex gap-2">
                <Input value={h} onChange={(e) => updateHighlight(i, e.target.value)} />
                <Button variant="ghost" size="icon" onClick={() => removeHighlight(i)}>
                  <Trash2 className="h-4 w-4 text-brand-600" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* 2. Institution Location & Boundaries */}
      <Card>
        <CardHeader
          title="ข้อมูลสถานศึกษา ที่ตั้ง และอาณาเขต"
          description="รายละเอียดที่แสดงในส่วน “ข้อมูลสถานศึกษา”"
          icon={<Building2 className="h-4 w-4" />}
        />
        <div className="space-y-4 p-6">
          <Field label="ที่อยู่สถานศึกษา">
            {(id) => (
              <Input
                id={id}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            )}
          </Field>

          <div className="grid gap-4 sm:grid-cols-4">
            <Field label="โทรศัพท์">
              {(id) => (
                <Input id={id} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              )}
            </Field>
            <Field label="โทรสาร">
              {(id) => (
                <Input id={id} value={form.fax} onChange={(e) => setForm({ ...form, fax: e.target.value })} />
              )}
            </Field>
            <Field label="เว็บไซต์">
              {(id) => (
                <Input id={id} value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
              )}
            </Field>
            <Field label="อีเมลสถานศึกษา">
              {(id) => (
                <Input id={id} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              )}
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="เนื้อที่">
              {(id) => (
                <Input
                  id={id}
                  value={form.area_size}
                  onChange={(e) => setForm({ ...form, area_size: e.target.value })}
                />
              )}
            </Field>
            <Field label="ระยะทางสำคัญ">
              {(id) => (
                <Input
                  id={id}
                  value={form.distance_info}
                  onChange={(e) => setForm({ ...form, distance_info: e.target.value })}
                />
              )}
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ทิศเหนือ">
              {(id) => (
                <Input
                  id={id}
                  value={form.boundaries.north}
                  onChange={(e) => setForm({ ...form, boundaries: { ...form.boundaries, north: e.target.value } })}
                />
              )}
            </Field>
            <Field label="ทิศใต้">
              {(id) => (
                <Input
                  id={id}
                  value={form.boundaries.south}
                  onChange={(e) => setForm({ ...form, boundaries: { ...form.boundaries, south: e.target.value } })}
                />
              )}
            </Field>
            <Field label="ทิศตะวันออก">
              {(id) => (
                <Input
                  id={id}
                  value={form.boundaries.east}
                  onChange={(e) => setForm({ ...form, boundaries: { ...form.boundaries, east: e.target.value } })}
                />
              )}
            </Field>
            <Field label="ทิศตะวันตก">
              {(id) => (
                <Input
                  id={id}
                  value={form.boundaries.west}
                  onChange={(e) => setForm({ ...form, boundaries: { ...form.boundaries, west: e.target.value } })}
                />
              )}
            </Field>
          </div>

          <Field label="สถานที่ตั้งวิทยาลัยแห่งที่ 2">
            {(id) => (
              <Textarea
                id={id}
                rows={2}
                value={form.campus2_info}
                onChange={(e) => setForm({ ...form, campus2_info: e.target.value })}
              />
            )}
          </Field>
        </div>
      </Card>

      {/* 3. History Timeline */}
      <Card>
        <CardHeader
          title="ประวัติการจัดการศึกษา (Timeline)"
          description="บทนำและลำดับเหตุการณ์สำคัญแยกตามปี พ.ศ."
          icon={<History className="h-4 w-4" />}
          actions={
            <Button
              variant="outline"
              size="sm"
              icon={<Plus className="h-3.5 w-3.5" />}
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  history_milestones: [...prev.history_milestones, { year: 'พ.ศ. ', detail: '' }],
                }))
              }
            >
              เพิ่มเหตุการณ์
            </Button>
          }
        />
        <div className="space-y-4 p-6">
          <Field label="บทนำประวัติสถานศึกษา">
            {(id) => (
              <Textarea
                id={id}
                rows={3}
                value={form.history_intro}
                onChange={(e) => setForm({ ...form, history_intro: e.target.value })}
              />
            )}
          </Field>

          <div className="space-y-2.5">
            {form.history_milestones.map((m, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-[180px_1fr_auto]">
                <Input
                  value={m.year}
                  onChange={(e) => updateMilestone(i, 'year', e.target.value)}
                  placeholder="พ.ศ. 2565"
                />
                <Input
                  value={m.detail}
                  onChange={(e) => updateMilestone(i, 'detail', e.target.value)}
                  placeholder="รายละเอียดเหตุการณ์สำคัญ"
                />
                <Button variant="ghost" size="icon" onClick={() => removeMilestone(i)}>
                  <Trash2 className="h-4 w-4 text-brand-600" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* 4. Contact & Map */}
      <Card>
        <CardHeader
          title="ข้อมูลติดต่อศูนย์สอบและแผนที่ Google Maps"
          description="แสดงในหน้า /contact และแถบข้อมูลด้านบน/ด้านล่างของเว็บ"
          icon={<MapPin className="h-4 w-4" />}
        />
        <div className="space-y-4 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="ชื่อศูนย์สอบ">
              {(id) => (
                <Input
                  id={id}
                  value={form.contact_center_name}
                  onChange={(e) => setForm({ ...form, contact_center_name: e.target.value })}
                />
              )}
            </Field>
            <Field label="เวลาทำการ">
              {(id) => (
                <Input
                  id={id}
                  value={form.office_hours}
                  onChange={(e) => setForm({ ...form, office_hours: e.target.value })}
                />
              )}
            </Field>
            <Field label="ชื่อผู้ประสานงาน">
              {(id) => (
                <Input
                  id={id}
                  value={form.contact_person}
                  onChange={(e) => setForm({ ...form, contact_person: e.target.value })}
                />
              )}
            </Field>
            <Field label="ตำแหน่ง">
              {(id) => (
                <Input
                  id={id}
                  value={form.contact_position}
                  onChange={(e) => setForm({ ...form, contact_position: e.target.value })}
                />
              )}
            </Field>
            <Field label="เบอร์โทรศัพท์มือถือ / ติดต่อด่วน">
              {(id) => (
                <Input
                  id={id}
                  value={form.contact_mobile}
                  onChange={(e) => setForm({ ...form, contact_mobile: e.target.value })}
                />
              )}
            </Field>
            <Field label="อีเมลติดต่อศูนย์สอบ">
              {(id) => (
                <Input
                  id={id}
                  value={form.contact_email}
                  onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                />
              )}
            </Field>
          </div>

          <Field label="Google Maps Embed URL" hint="วางค่า src จาก iframe ของ Google Maps Embed">
            {(id) => (
              <Input
                id={id}
                value={form.map_embed_url}
                onChange={(e) => setForm({ ...form, map_embed_url: e.target.value })}
                placeholder="https://www.google.com/maps/embed?pb=..."
              />
            )}
          </Field>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button icon={<Save className="h-4 w-4" />} size="lg" onClick={handleSave} loading={saving} disabled={disabled}>
          บันทึกข้อมูลสถานศึกษาทั้งหมด
        </Button>
      </div>
    </div>
  );
}
