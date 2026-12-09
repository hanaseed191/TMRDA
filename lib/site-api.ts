// =====================================================================
// CMS / Public Profile Website data access layer
// Reads & writes Supabase CMS tables with automatic fallback to
// migrated WordPress defaults when 003_cms_profile.sql hasn't been run.
// =====================================================================

import { supabase } from './supabase/client';
import {
  DEFAULT_COVERS,
  DEFAULT_DOCUMENTS,
  DEFAULT_INSTITUTION_PROFILE,
  DEFAULT_MOU_PARTNERS,
  DEFAULT_POSTS,
} from './site-defaults';
import type {
  InstitutionProfile,
  SiteCover,
  SiteDocument,
  SiteMouPartner,
  SitePost,
} from './site-types';

function isMissingTable(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const msg = (err.message || '').toLowerCase();
  return (
    err.code === '42P01' ||
    err.code === 'PGRST205' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

export async function cmsSchemaReady(): Promise<boolean> {
  const { error } = await supabase.from('site_settings').select('id').limit(1);
  return !error;
}

export async function uploadSiteAsset(
  folder: 'covers' | 'posts' | 'mou' | 'documents' | 'institution',
  file: File
): Promise<{ url: string; fileName: string; fileSize: string; fileType: string }> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
  const path = `site_media/${folder}/${Date.now()}_${safeName}`;
  const up = await supabase.storage.from('documents').upload(path, file, {
    cacheControl: '3600',
    upsert: true,
    contentType: file.type || undefined,
  });
  if (up.error) throw new Error(up.error.message);
  const url = supabase.storage.from('documents').getPublicUrl(path).data.publicUrl;
  return {
    url,
    fileName: file.name,
    fileSize: formatFileSize(file.size),
    fileType: ext.toUpperCase(),
  };
}

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function slugify(input: string): string {
  const base = input
    .trim()
    .toLowerCase()
    .replace(/[^\u0E00-\u0E7Fa-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 70);
  return base || `post-${Date.now()}`;
}

// ---------------------------------------------------------------------
// Institution Settings
// ---------------------------------------------------------------------

export const siteSettings = {
  async get(): Promise<InstitutionProfile> {
    const res = await supabase.from('site_settings').select('data').eq('id', 1).maybeSingle();
    if (res.error) {
      if (isMissingTable(res.error)) return DEFAULT_INSTITUTION_PROFILE;
      return DEFAULT_INSTITUTION_PROFILE;
    }
    if (!res.data?.data || Object.keys(res.data.data as object).length === 0) {
      return DEFAULT_INSTITUTION_PROFILE;
    }
    const raw = res.data.data as Partial<InstitutionProfile>;
    return {
      ...DEFAULT_INSTITUTION_PROFILE,
      ...raw,
      boundaries: {
        ...DEFAULT_INSTITUTION_PROFILE.boundaries,
        ...(raw.boundaries || {}),
      },
      about_center_highlights:
        Array.isArray(raw.about_center_highlights) && raw.about_center_highlights.length > 0
          ? raw.about_center_highlights
          : DEFAULT_INSTITUTION_PROFILE.about_center_highlights,
      history_milestones:
        Array.isArray(raw.history_milestones) && raw.history_milestones.length > 0
          ? raw.history_milestones
          : DEFAULT_INSTITUTION_PROFILE.history_milestones,
    };
  },

  async save(profile: InstitutionProfile): Promise<InstitutionProfile> {
    check(
      await supabase
        .from('site_settings')
        .upsert({ id: 1, data: profile, updated_at: new Date().toISOString() })
        .select()
        .single()
    );
    return profile;
  },
};

// ---------------------------------------------------------------------
// Hero Covers
// ---------------------------------------------------------------------

export const siteCovers = {
  async list(opts: { activeOnly?: boolean; fallback?: boolean } = {}): Promise<SiteCover[]> {
    let q = supabase.from('site_covers').select('*').order('sort_order').order('id');
    if (opts.activeOnly) q = q.eq('is_active', true);
    const res = await q;
    if (res.error) {
      if (opts.fallback !== false) {
        return opts.activeOnly ? DEFAULT_COVERS.filter((c) => c.is_active) : DEFAULT_COVERS;
      }
      throw new Error(res.error.message);
    }
    const rows = (res.data || []) as SiteCover[];
    if (rows.length === 0 && opts.fallback !== false) {
      return opts.activeOnly ? DEFAULT_COVERS.filter((c) => c.is_active) : DEFAULT_COVERS;
    }
    return rows;
  },

  async save(c: Partial<SiteCover>): Promise<SiteCover> {
    const payload = {
      title: c.title?.trim() || '',
      subtitle: c.subtitle?.trim() || '',
      badge: c.badge?.trim() || '',
      cta_label: c.cta_label?.trim() || 'ดูรายละเอียด',
      cta_href: c.cta_href?.trim() || '/training',
      image_url: c.image_url?.trim() || '',
      sort_order: Number(c.sort_order) || 0,
      is_active: c.is_active ?? true,
    };
    const res = c.id
      ? await supabase.from('site_covers').update(payload).eq('id', c.id).select().single()
      : await supabase.from('site_covers').insert(payload).select().single();
    return check(res) as SiteCover;
  },

  async remove(id: number) {
    check(await supabase.from('site_covers').delete().eq('id', id));
  },
};

// ---------------------------------------------------------------------
// Blog / News Posts
// ---------------------------------------------------------------------

export const sitePosts = {
  async list(opts: { publishedOnly?: boolean; category?: string; fallback?: boolean } = {}): Promise<SitePost[]> {
    let q = supabase.from('site_posts').select('*').order('published_at', { ascending: false }).order('id', { ascending: false });
    if (opts.publishedOnly) q = q.eq('is_published', true);
    if (opts.category && opts.category !== 'all') q = q.eq('category', opts.category);
    const res = await q;
    if (res.error) {
      if (opts.fallback !== false) {
        return DEFAULT_POSTS.filter((p) => {
          if (opts.publishedOnly && !p.is_published) return false;
          if (opts.category && opts.category !== 'all' && p.category !== opts.category) return false;
          return true;
        });
      }
      throw new Error(res.error.message);
    }
    const rows = (res.data || []) as SitePost[];
    if (rows.length === 0 && opts.fallback !== false) {
      return DEFAULT_POSTS.filter((p) => {
        if (opts.publishedOnly && !p.is_published) return false;
        if (opts.category && opts.category !== 'all' && p.category !== opts.category) return false;
        return true;
      });
    }
    return rows;
  },

  async getBySlug(slug: string): Promise<SitePost | null> {
    const decoded = decodeURIComponent(slug);
    const res = await supabase.from('site_posts').select('*').eq('slug', decoded).maybeSingle();
    if (!res.error && res.data) return res.data as SitePost;
    return DEFAULT_POSTS.find((p) => p.slug === decoded) || null;
  },

  async save(p: Partial<SitePost>): Promise<SitePost> {
    const payload = {
      title: p.title?.trim() || '',
      slug: p.slug?.trim() || slugify(p.title || ''),
      category: p.category || 'news',
      excerpt: p.excerpt?.trim() || '',
      content: p.content?.trim() || '',
      cover_url: p.cover_url?.trim() || '',
      author_name: p.author_name?.trim() || 'TMRDA',
      is_published: p.is_published ?? true,
      published_at: p.published_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const res = p.id
      ? await supabase.from('site_posts').update(payload).eq('id', p.id).select().single()
      : await supabase.from('site_posts').insert(payload).select().single();
    return check(res) as SitePost;
  },

  async remove(id: number) {
    check(await supabase.from('site_posts').delete().eq('id', id));
  },
};

// ---------------------------------------------------------------------
// MOU Training & Company Partners
// ---------------------------------------------------------------------

export const siteMou = {
  async list(opts: { activeOnly?: boolean; fallback?: boolean } = {}): Promise<SiteMouPartner[]> {
    let q = supabase.from('site_mou_partners').select('*').order('sort_order').order('id');
    if (opts.activeOnly) q = q.eq('is_active', true);
    const res = await q;
    if (res.error) {
      if (opts.fallback !== false) {
        return opts.activeOnly ? DEFAULT_MOU_PARTNERS.filter((m) => m.is_active) : DEFAULT_MOU_PARTNERS;
      }
      throw new Error(res.error.message);
    }
    const rows = (res.data || []) as SiteMouPartner[];
    if (rows.length === 0 && opts.fallback !== false) {
      return opts.activeOnly ? DEFAULT_MOU_PARTNERS.filter((m) => m.is_active) : DEFAULT_MOU_PARTNERS;
    }
    return rows;
  },

  async save(m: Partial<SiteMouPartner>): Promise<SiteMouPartner> {
    const payload = {
      name: m.name?.trim() || '',
      category: m.category || 'company',
      description: m.description?.trim() || '',
      logo_url: m.logo_url?.trim() || '',
      website_url: m.website_url?.trim() || '',
      mou_year: m.mou_year?.trim() || '',
      sort_order: Number(m.sort_order) || 0,
      is_active: m.is_active ?? true,
    };
    const res = m.id
      ? await supabase.from('site_mou_partners').update(payload).eq('id', m.id).select().single()
      : await supabase.from('site_mou_partners').insert(payload).select().single();
    return check(res) as SiteMouPartner;
  },

  async remove(id: number) {
    check(await supabase.from('site_mou_partners').delete().eq('id', id));
  },
};

// ---------------------------------------------------------------------
// Knowledge Base Documents (PDF Downloads)
// ---------------------------------------------------------------------

export const siteDocs = {
  async list(opts: { publishedOnly?: boolean; category?: string; fallback?: boolean } = {}): Promise<SiteDocument[]> {
    let q = supabase.from('site_documents').select('*').order('created_at', { ascending: false }).order('id', { ascending: false });
    if (opts.publishedOnly) q = q.eq('is_published', true);
    if (opts.category && opts.category !== 'all') q = q.eq('category', opts.category);
    const res = await q;
    if (res.error) {
      if (opts.fallback !== false) {
        return DEFAULT_DOCUMENTS.filter((d) => {
          if (opts.publishedOnly && !d.is_published) return false;
          if (opts.category && opts.category !== 'all' && d.category !== opts.category) return false;
          return true;
        });
      }
      throw new Error(res.error.message);
    }
    const rows = (res.data || []) as SiteDocument[];
    if (rows.length === 0 && opts.fallback !== false) {
      return DEFAULT_DOCUMENTS.filter((d) => {
        if (opts.publishedOnly && !d.is_published) return false;
        if (opts.category && opts.category !== 'all' && d.category !== opts.category) return false;
        return true;
      });
    }
    return rows;
  },

  async save(d: Partial<SiteDocument>): Promise<SiteDocument> {
    const payload = {
      title: d.title?.trim() || '',
      category: d.category || 'competency',
      description: d.description?.trim() || '',
      file_url: d.file_url?.trim() || '',
      file_name: d.file_name?.trim() || '',
      file_size: d.file_size?.trim() || '',
      file_type: d.file_type?.trim() || 'PDF',
      is_published: d.is_published ?? true,
    };
    const res = d.id
      ? await supabase.from('site_documents').update(payload).eq('id', d.id).select().single()
      : await supabase.from('site_documents').insert(payload).select().single();
    return check(res) as SiteDocument;
  },

  async remove(id: number) {
    check(await supabase.from('site_documents').delete().eq('id', id));
  },

  async trackDownload(id: number) {
    await supabase.rpc('tmrda_increment_doc_download', { p_doc_id: id }).then(() => {}, () => {});
  },
};

// ---------------------------------------------------------------------
// Seed WordPress Defaults into Supabase (one-click for Admin)
// ---------------------------------------------------------------------

export async function seedCmsDefaults(): Promise<void> {
  await siteSettings.save(DEFAULT_INSTITUTION_PROFILE);

  const existingCovers = await supabase.from('site_covers').select('id').limit(1);
  if (!existingCovers.error && (existingCovers.data || []).length === 0) {
    await supabase.from('site_covers').insert(
      DEFAULT_COVERS.map(({ id: _id, ...rest }) => rest)
    );
  }

  const existingPosts = await supabase.from('site_posts').select('id').limit(1);
  if (!existingPosts.error && (existingPosts.data || []).length === 0) {
    await supabase.from('site_posts').insert(
      DEFAULT_POSTS.map(({ id: _id, ...rest }) => rest)
    );
  }

  const existingMou = await supabase.from('site_mou_partners').select('id').limit(1);
  if (!existingMou.error && (existingMou.data || []).length === 0) {
    await supabase.from('site_mou_partners').insert(
      DEFAULT_MOU_PARTNERS.map(({ id: _id, ...rest }) => rest)
    );
  }

  const existingDocs = await supabase.from('site_documents').select('id').limit(1);
  if (!existingDocs.error && (existingDocs.data || []).length === 0) {
    await supabase.from('site_documents').insert(
      DEFAULT_DOCUMENTS.map(({ id: _id, ...rest }) => rest)
    );
  }
}
