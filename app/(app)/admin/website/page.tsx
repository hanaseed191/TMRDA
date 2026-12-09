'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Database,
  Download,
  ExternalLink,
  FileDown,
  Handshake,
  Image as ImageIcon,
  Newspaper,
  TriangleAlert,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button, Callout } from '@/components/ui';
import CoversTab from '@/components/admin/website/CoversTab';
import PostsTab from '@/components/admin/website/PostsTab';
import MouTab from '@/components/admin/website/MouTab';
import DocumentsTab from '@/components/admin/website/DocumentsTab';
import InstitutionTab from '@/components/admin/website/InstitutionTab';
import { cn } from '@/lib/cn';
import { errorMessage } from '@/lib/format';
import {
  cmsSchemaReady,
  seedCmsDefaults,
  siteCovers,
  siteDocs,
  siteMou,
  sitePosts,
  siteSettings,
} from '@/lib/site-api';
import { DEFAULT_INSTITUTION_PROFILE } from '@/lib/site-defaults';
import type {
  InstitutionProfile,
  SiteCover,
  SiteDocument,
  SiteMouPartner,
  SitePost,
} from '@/lib/site-types';

type SectionKey = 'covers' | 'posts' | 'mou' | 'documents' | 'institution';

export default function AdminWebsitePage() {
  const [section, setSection] = useState<SectionKey>('covers');
  const [ready, setReady] = useState<boolean | null>(null);
  const [seeding, setSeeding] = useState(false);

  const [covers, setCovers] = useState<SiteCover[]>([]);
  const [posts, setPosts] = useState<SitePost[]>([]);
  const [partners, setPartners] = useState<SiteMouPartner[]>([]);
  const [docs, setDocs] = useState<SiteDocument[]>([]);
  const [profile, setProfile] = useState<InstitutionProfile>(DEFAULT_INSTITUTION_PROFILE);

  const loadAll = useCallback(async () => {
    const ok = await cmsSchemaReady().catch(() => false);
    setReady(ok);
    if (!ok) {
      const [c, p, m, d, s] = await Promise.all([
        siteCovers.list({ fallback: true }),
        sitePosts.list({ fallback: true }),
        siteMou.list({ fallback: true }),
        siteDocs.list({ fallback: true }),
        siteSettings.get(),
      ]);
      setCovers(c);
      setPosts(p);
      setPartners(m);
      setDocs(d);
      setProfile(s);
      return;
    }

    const [c, p, m, d, s] = await Promise.all([
      siteCovers.list({ fallback: false }).catch(() => [] as SiteCover[]),
      sitePosts.list({ fallback: false }).catch(() => [] as SitePost[]),
      siteMou.list({ fallback: false }).catch(() => [] as SiteMouPartner[]),
      siteDocs.list({ fallback: false }).catch(() => [] as SiteDocument[]),
      siteSettings.get(),
    ]);
    setCovers(c);
    setPosts(p);
    setPartners(m);
    setDocs(d);
    setProfile(s);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedCmsDefaults();
      toast.success('นำเข้าข้อมูลเริ่มต้นเรียบร้อยแล้ว');
      await loadAll();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSeeding(false);
    }
  };

  const isEmptyDb =
    ready === true &&
    covers.length === 0 &&
    posts.length === 0 &&
    partners.length === 0 &&
    docs.length === 0;

  const navItems: {
    key: SectionKey;
    label: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { key: 'covers', label: 'ภาพปกหน้าแรก', desc: 'สไลด์แบนเนอร์หลัก', icon: ImageIcon, count: covers.length },
    { key: 'posts', label: 'บทความและข่าวสาร', desc: 'การฝึกอบรม · ประชาสัมพันธ์', icon: Newspaper, count: posts.length },
    { key: 'mou', label: 'องค์กร MOU', desc: 'โลโก้และสถานประกอบการ', icon: Handshake, count: partners.length },
    { key: 'documents', label: 'คลังความรู้ (PDF)', desc: 'ไฟล์ดาวน์โหลดและคู่มือ', icon: FileDown, count: docs.length },
    { key: 'institution', label: 'ข้อมูลสถานศึกษา', desc: 'ที่ตั้ง ประวัติ ติดต่อ แผนที่', icon: Building2 },
  ];

  return (
    <div className="space-y-6">
      {/* Clean Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-zinc-950">
            จัดการเนื้อหาเว็บไซต์
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            แก้ไขภาพปก บทความ พันธมิตร MOU เอกสาร PDF คลังความรู้ และข้อมูลวิทยาลัยเทคนิคสมุทรสาคร
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {ready === true && (
            <Button
              variant="outline"
              size="sm"
              icon={<Download className="h-4 w-4" />}
              onClick={handleSeed}
              loading={seeding}
            >
              โหลดข้อมูลตั้งต้น
            </Button>
          )}
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-zinc-950 px-3.5 text-sm font-medium text-white transition hover:bg-zinc-800"
          >
            เปิดหน้าเว็บไซต์
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {ready === false && (
        <Callout
          tone="amber"
          icon={<TriangleAlert className="h-5 w-5" />}
          title="ยังไม่ได้รันไฟล์ SQL สร้างตารางเว็บไซต์ใน Supabase"
        >
          กรุณานำไฟล์{' '}
          <code className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold">
            supabase/migrations/003_cms_profile.sql
          </code>{' '}
          ไปรันใน Supabase SQL Editor เพื่อให้สามารถบันทึกข้อมูลและอัปโหลดไฟล์ได้ครับ
        </Callout>
      )}

      {isEmptyDb && (
        <Callout
          tone="blue"
          icon={<Database className="h-5 w-5" />}
          title="ฐานข้อมูลพร้อมใช้งานแล้ว"
          action={
            <Button size="sm" onClick={handleSeed} loading={seeding}>
              นำเข้าข้อมูลตั้งต้น
            </Button>
          }
        >
          สามารถกดปุ่มด้านขวาเพื่อเติมข้อมูลตั้งต้น (ภาพปก ข่าวสาร รายชื่อบริษัท MOU คลังความรู้ และประวัติวิทยาลัย) เข้าสู่ฐานข้อมูลแล้วแก้ไขต่อได้ทันที
        </Callout>
      )}

      {/* Clean 2-column back-office layout */}
      <div className="grid gap-6 lg:grid-cols-[240px_1fr] lg:items-start">
        <aside className="flex gap-1.5 overflow-x-auto pb-1 lg:sticky lg:top-24 lg:flex-col lg:overflow-visible lg:pb-0">
          {navItems.map((item) => {
            const active = section === item.key;
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setSection(item.key)}
                className={cn(
                  'flex shrink-0 items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition lg:w-full',
                  active
                    ? 'border-brand-200 bg-brand-50/70 text-brand-800'
                    : 'border-transparent bg-surface text-zinc-600 hover:border-zinc-200 hover:text-zinc-950'
                )}
              >
                <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-brand-600' : 'text-zinc-400')} />
                <div className="min-w-0 flex-1">
                  <div className="whitespace-nowrap text-sm font-medium">{item.label}</div>
                  <div className="hidden truncate text-[0.75rem] text-zinc-400 lg:block">{item.desc}</div>
                </div>
                {item.count !== undefined && (
                  <span
                    className={cn(
                      'rounded-md px-1.5 py-0.5 text-xs font-semibold tabular',
                      active ? 'bg-brand-600 text-white' : 'bg-zinc-100 text-zinc-600'
                    )}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        <div className="min-w-0">
          {section === 'covers' && <CoversTab items={covers} disabled={ready === false} onChanged={loadAll} />}
          {section === 'posts' && <PostsTab items={posts} disabled={ready === false} onChanged={loadAll} />}
          {section === 'mou' && <MouTab items={partners} disabled={ready === false} onChanged={loadAll} />}
          {section === 'documents' && <DocumentsTab items={docs} disabled={ready === false} onChanged={loadAll} />}
          {section === 'institution' && (
            <InstitutionTab profile={profile} disabled={ready === false} onSaved={(p) => setProfile(p)} />
          )}
        </div>
      </div>
    </div>
  );
}
