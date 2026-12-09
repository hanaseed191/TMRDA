'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Database,
  ExternalLink,
  FileDown,
  Handshake,
  Image as ImageIcon,
  Newspaper,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button, Callout, PageHeader, Tabs } from '@/components/ui';
import CoversTab from '@/components/admin/website/CoversTab';
import PostsTab from '@/components/admin/website/PostsTab';
import MouTab from '@/components/admin/website/MouTab';
import DocumentsTab from '@/components/admin/website/DocumentsTab';
import InstitutionTab from '@/components/admin/website/InstitutionTab';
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

type TabKey = 'covers' | 'posts' | 'mou' | 'documents' | 'institution';

export default function AdminWebsitePage() {
  const [tab, setTab] = useState<TabKey>('covers');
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
      // Show migrated defaults in read-only preview until SQL migration is applied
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
      toast.success('นำเข้าข้อมูลเริ่มต้นจาก WordPress (ภาพปก บทความ MOU คลังความรู้ และข้อมูลสถานศึกษา) เรียบร้อย');
      await loadAll();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSeeding(false);
    }
  };

  const isEmptyDb = ready === true && covers.length === 0 && posts.length === 0 && partners.length === 0 && docs.length === 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="WEBSITE CMS"
        title="จัดการเว็บไซต์ประชาสัมพันธ์"
        description="เพิ่มภาพปก เขียนบทความ/ข่าวสาร จัดการ MOU Training & Company อัปโหลดเอกสาร PDF คลังความรู้ และปรับแต่งข้อมูลสถานศึกษา"
        actions={
          <>
            {ready === true && (
              <Button variant="outline" icon={<Sparkles className="h-4 w-4" />} onClick={handleSeed} loading={seeding}>
                นำเข้าข้อมูลเริ่มต้นจาก WordPress
              </Button>
            )}
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800"
            >
              ดูหน้าเว็บไซต์จริง
              <ExternalLink className="h-4 w-4" />
            </a>
          </>
        }
      />

      {ready === false && (
        <Callout
          tone="amber"
          icon={<TriangleAlert className="h-5 w-5" />}
          title="ยังไม่ได้สร้างตาราง CMS ใน Supabase"
        >
          ตอนนี้หน้าเว็บไซต์กำลังแสดงข้อมูลเริ่มต้นที่ย้ายมาจาก WordPress อัตโนมัติ เพื่อให้ผู้ดูแลระบบบันทึกการแก้ไขลงฐานข้อมูลได้ กรุณารันไฟล์{' '}
          <code className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold">
            supabase/migrations/003_cms_profile.sql
          </code>{' '}
          ใน Supabase SQL Editor แล้วรีเฟรชหน้านี้ครับ
        </Callout>
      )}

      {isEmptyDb && (
        <Callout
          tone="blue"
          icon={<Database className="h-5 w-5" />}
          title="ตาราง CMS พร้อมใช้งานแล้ว — ยังไม่มีข้อมูลในฐานข้อมูล"
          action={
            <Button size="sm" icon={<Sparkles className="h-4 w-4" />} onClick={handleSeed} loading={seeding}>
              นำเข้าข้อมูลเริ่มต้นเลย
            </Button>
          }
        >
          กดปุ่มด้านขวาเพื่อนำเข้าข้อมูลที่ดึงมาจาก WordPress (ภาพปก 3 ภาพ, บทความ 6 เรื่อง, พันธมิตร MOU 13 แห่ง, คลังความรู้ 3 หมวด และประวัติวิทยาลัยเทคนิคสมุทรสาคร) เข้าสู่ฐานข้อมูลทันที
        </Callout>
      )}

      <Tabs<TabKey>
        value={tab}
        onChange={setTab}
        items={[
          { value: 'covers', label: 'ภาพปก (Hero)', icon: <ImageIcon className="h-4 w-4" />, count: covers.length },
          { value: 'posts', label: 'บทความ / Blog', icon: <Newspaper className="h-4 w-4" />, count: posts.length },
          { value: 'mou', label: 'MOU & Company', icon: <Handshake className="h-4 w-4" />, count: partners.length },
          { value: 'documents', label: 'คลังความรู้ PDF', icon: <FileDown className="h-4 w-4" />, count: docs.length },
          { value: 'institution', label: 'ข้อมูลสถานศึกษา', icon: <Building2 className="h-4 w-4" /> },
        ]}
      />

      {tab === 'covers' && <CoversTab items={covers} disabled={ready === false} onChanged={loadAll} />}
      {tab === 'posts' && <PostsTab items={posts} disabled={ready === false} onChanged={loadAll} />}
      {tab === 'mou' && <MouTab items={partners} disabled={ready === false} onChanged={loadAll} />}
      {tab === 'documents' && <DocumentsTab items={docs} disabled={ready === false} onChanged={loadAll} />}
      {tab === 'institution' && (
        <InstitutionTab profile={profile} disabled={ready === false} onSaved={(p) => setProfile(p)} />
      )}
    </div>
  );
}
