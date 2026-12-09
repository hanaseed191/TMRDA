'use client';

import React, { useMemo, useState } from 'react';
import { Download, FileText, Pencil, Plus, Trash2, Upload } from 'lucide-react';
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
import { errorMessage } from '@/lib/format';
import { siteDocs, uploadSiteAsset } from '@/lib/site-api';
import { DOC_CATEGORY_META, type DocCategory, type SiteDocument } from '@/lib/site-types';

const EMPTY: Partial<SiteDocument> = {
  title: '',
  category: 'competency',
  description: '',
  file_url: '',
  file_name: '',
  file_size: '',
  file_type: 'PDF',
  is_published: true,
};

export default function DocumentsTab({
  items,
  disabled,
  onChanged,
}: {
  items: SiteDocument[];
  disabled?: boolean;
  onChanged: () => void;
}) {
  const confirm = useConfirm();
  const [editing, setEditing] = useState<Partial<SiteDocument> | null>(null);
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
      const up = await uploadSiteAsset('documents', file);
      setEditing({
        ...editing,
        file_url: up.url,
        file_name: up.fileName,
        file_size: up.fileSize,
        file_type: up.fileType || 'PDF',
        title: editing.title?.trim() ? editing.title : file.name.replace(/\.[^.]+$/, ''),
      });
      toast.success('อัปโหลดไฟล์เอกสารเรียบร้อย');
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
      toast.error('กรุณากรอกชื่อเอกสาร');
      return;
    }
    if (!editing.file_url?.trim()) {
      toast.error('กรุณาอัปโหลดไฟล์ PDF หรือใส่ลิงก์ดาวน์โหลด');
      return;
    }
    setSaving(true);
    try {
      await siteDocs.save(editing);
      toast.success(editing.id ? 'บันทึกเอกสารแล้ว' : 'เพิ่มเอกสารในคลังความรู้แล้ว');
      setEditing(null);
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (doc: SiteDocument) => {
    const ok = await confirm({
      title: 'ลบเอกสารนี้?',
      description: `ต้องการลบ “${doc.title}” ออกจากคลังความรู้หรือไม่`,
      confirmLabel: 'ลบเอกสาร',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await siteDocs.remove(doc.id);
      toast.success('ลบเอกสารแล้ว');
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">คลังความรู้และไฟล์ดาวน์โหลด PDF</h2>
          <p className="text-sm text-zinc-500">
            อัปโหลดเอกสาร PDF คู่มือการสอบ มาตรฐานฝีมือแรงงาน และหลักสูตรให้ผู้เยี่ยมชมดาวน์โหลดที่หน้า /knowledge
          </p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={() => setEditing({ ...EMPTY })} disabled={disabled}>
          อัปโหลด / เพิ่มเอกสาร PDF
        </Button>
      </div>

      {items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="ยังไม่มีเอกสารในคลังความรู้"
            description="อัปโหลดไฟล์ PDF หรือแนบลิงก์เอกสารเพื่อให้ผู้ใช้งานดาวน์โหลด"
          />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <THead>
              <TR>
                <TH>ชื่อเอกสาร</TH>
                <TH>หมวดหมู่</TH>
                <TH>ไฟล์</TH>
                <TH>ดาวน์โหลด</TH>
                <TH>สถานะ</TH>
                <TH className="text-right">จัดการ</TH>
              </TR>
            </THead>
            <tbody>
              {paginated.map((d) => (
                <TR key={d.id}>
                  <TD>
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                        <FileText className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="line-clamp-1 font-medium text-zinc-950">{d.title}</div>
                        {d.file_name && <div className="line-clamp-1 font-mono text-xs text-zinc-400">{d.file_name}</div>}
                      </div>
                    </div>
                  </TD>
                  <TD>
                    <Badge tone="neutral">{DOC_CATEGORY_META[d.category]?.shortLabel || d.category}</Badge>
                  </TD>
                  <TD className="text-xs text-zinc-500 tabular">
                    {d.file_type || 'PDF'} {d.file_size ? `· ${d.file_size}` : ''}
                  </TD>
                  <TD className="text-xs font-medium text-zinc-700 tabular">{d.download_count || 0} ครั้ง</TD>
                  <TD>
                    <Badge tone={d.is_published ? 'green' : 'neutral'} dot>
                      {d.is_published ? 'เผยแพร่' : 'ซ่อนอยู่'}
                    </Badge>
                  </TD>
                  <TD className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <a
                        href={d.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                        title="ดาวน์โหลดไฟล์"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                      <Button variant="ghost" size="icon-sm" onClick={() => setEditing(d)} disabled={disabled}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => handleRemove(d)} disabled={disabled}>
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
        unit="เอกสาร"
      />

      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'แก้ไขเอกสารคลังความรู้' : 'เพิ่มเอกสาร PDF ในคลังความรู้'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditing(null)}>
              ยกเลิก
            </Button>
            <Button onClick={handleSave} loading={saving}>
              บันทึกเอกสาร
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <Field label="อัปโหลดไฟล์ PDF / เอกสาร (แนะนำ)" hint="รองรับไฟล์ .pdf, .doc, .docx, .xls, .xlsx, .ppt, .zip">
              {() => (
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-200 bg-canvas/60 px-4 py-6 text-center transition hover:border-brand-400 hover:bg-brand-50/30">
                  <Upload className="h-6 w-6 text-brand-600" />
                  <span className="text-sm font-medium text-zinc-800">
                    {uploading ? 'กำลังอัปโหลดไฟล์ขึ้นเซิร์ฟเวอร์…' : 'คลิกเพื่อเลือกไฟล์ PDF หรือเอกสารจากเครื่อง'}
                  </span>
                  {editing.file_name && (
                    <span className="font-mono text-xs text-emerald-700">
                      ไฟล์ปัจจุบัน: {editing.file_name} {editing.file_size ? `(${editing.file_size})` : ''}
                    </span>
                  )}
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,application/pdf"
                    className="sr-only"
                    onChange={handleUpload}
                    disabled={uploading}
                  />
                </label>
              )}
            </Field>

            <Field label="ชื่อเอกสาร" required>
              {(id) => (
                <Input
                  id={id}
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="เช่น คู่มือการทดสอบมาตรฐานฝีมือแรงงาน สาขาช่างไฟฟ้า"
                />
              )}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="หมวดหมู่คลังความรู้">
                {(id) => (
                  <Select
                    id={id}
                    value={editing.category || 'competency'}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value as DocCategory })}
                  >
                    <option value="competency">ศูนย์ทดสอบสมรรถนะวิชาชีพ</option>
                    <option value="dsd">ศูนย์ทดสอบสถาบันพัฒนาฝีมือแรงงาน (สพร.)</option>
                    <option value="btech">หลักสูตรเทคโนโลยีบัณฑิต (ทล.บ.)</option>
                    <option value="other">เอกสารและคู่มืออื่น ๆ</option>
                  </Select>
                )}
              </Field>
              <Field label="ขนาดไฟล์ / ประเภท">
                {(id) => (
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      id={id}
                      value={editing.file_type || 'PDF'}
                      onChange={(e) => setEditing({ ...editing, file_type: e.target.value })}
                      placeholder="PDF"
                    />
                    <Input
                      value={editing.file_size || ''}
                      onChange={(e) => setEditing({ ...editing, file_size: e.target.value })}
                      placeholder="1.5 MB"
                    />
                  </div>
                )}
              </Field>
            </div>

            <Field label="ลิงก์ไฟล์เอกสาร (URL)" required>
              {(id) => (
                <Input
                  id={id}
                  value={editing.file_url || ''}
                  onChange={(e) => setEditing({ ...editing, file_url: e.target.value })}
                  placeholder="https://... (เติมให้อัตโนมัติเมื่ออัปโหลดด้านบน)"
                />
              )}
            </Field>

            <Field label="คำอธิบายเอกสาร">
              {(id) => (
                <Textarea
                  id={id}
                  rows={3}
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  placeholder="สรุปรายละเอียดของเอกสารเพื่อให้ผู้ใช้งานค้นหาได้ง่าย"
                />
              )}
            </Field>

            <Switch
              checked={editing.is_published ?? true}
              onChange={(v) => setEditing({ ...editing, is_published: v })}
              label="เปิดให้ดาวน์โหลดบนหน้าคลังความรู้"
            />
          </div>
        )}
      </Dialog>
    </div>
  );
}
