// =====================================================================
// Public Profile Website & CMS types
// =====================================================================

export interface SiteCover {
  id: number;
  title: string;
  subtitle: string;
  badge: string;
  cta_label: string;
  cta_href: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
}

export type PostCategory = 'training' | 'news' | 'article';

export interface SitePost {
  id: number;
  title: string;
  slug: string;
  category: PostCategory;
  excerpt: string;
  content: string;
  cover_url: string;
  author_name: string;
  is_published: boolean;
  published_at: string;
  created_at?: string;
  updated_at?: string;
}

export type MouCategory = 'company' | 'institution' | 'government';

export interface SiteMouPartner {
  id: number;
  name: string;
  category: MouCategory;
  description: string;
  logo_url: string;
  website_url: string;
  mou_year?: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
}

export type DocCategory = 'competency' | 'dsd' | 'btech' | 'other';

export interface SiteDocument {
  id: number;
  title: string;
  category: DocCategory;
  description: string;
  file_url: string;
  file_name: string;
  file_size: string;
  file_type: string;
  download_count: number;
  is_published: boolean;
  created_at?: string;
}

export interface HistoryMilestone {
  year: string;
  detail: string;
}

export interface InstitutionProfile {
  site_name: string;
  site_subtitle: string;
  hero_tagline: string;
  logo_url: string;
  campus_image_url: string;
  about_center_title: string;
  about_center_body: string;
  about_center_highlights: string[];
  institution_name: string;
  address: string;
  phone: string;
  fax: string;
  website: string;
  email: string;
  area_size: string;
  distance_info: string;
  boundaries: {
    north: string;
    south: string;
    east: string;
    west: string;
  };
  campus2_info: string;
  history_intro: string;
  history_milestones: HistoryMilestone[];
  contact_center_name: string;
  contact_person: string;
  contact_position: string;
  contact_mobile: string;
  contact_email: string;
  office_hours: string;
  map_embed_url: string;
}

export const POST_CATEGORY_LABEL: Record<PostCategory, string> = {
  training: 'การฝึกอบรม',
  news: 'ประชาสัมพันธ์',
  article: 'บทความและข่าวสาร',
};

export const MOU_CATEGORY_LABEL: Record<MouCategory, string> = {
  company: 'สถานประกอบการ',
  institution: 'สถาบันการศึกษา',
  government: 'หน่วยงานภาครัฐ',
};

export const DOC_CATEGORY_META: Record<
  DocCategory,
  { label: string; shortLabel: string; description: string; image: string }
> = {
  competency: {
    label: 'ศูนย์ทดสอบสมรรถนะวิชาชีพ',
    shortLabel: 'สมรรถนะวิชาชีพ',
    description: 'คู่มือ เกณฑ์ประเมิน แบบฟอร์ม และเอกสารประกอบการทดสอบสมรรถนะวิชาชีพ',
    image: '/site/kb/competency.png',
  },
  dsd: {
    label: 'ศูนย์ทดสอบสถาบันพัฒนาฝีมือแรงงาน',
    shortLabel: 'สพร. / มาตรฐานฝีมือแรงงาน',
    description: 'มาตรฐานฝีมือแรงงานแห่งชาติ เอกสารการสมัคร และแนวข้อสอบจากกรมพัฒนาฝีมือแรงงาน',
    image: '/site/kb/dsd.jpg',
  },
  btech: {
    label: 'หลักสูตรเทคโนโลยีบัณฑิต (ทล.บ.)',
    shortLabel: 'หลักสูตร ทล.บ.',
    description: 'โครงสร้างหลักสูตร เอกสารประกอบการเรียน และคู่มือนักศึกษาสาขาเทคโนโลยีเมคคาทรอนิกส์และหุ่นยนต์',
    image: '/site/kb/btech.jpg',
  },
  other: {
    label: 'เอกสารและคู่มืออื่น ๆ',
    shortLabel: 'เอกสารทั่วไป',
    description: 'แบบฟอร์ม ประกาศ ระเบียบ และเอกสารดาวน์โหลดอื่น ๆ ของศูนย์ทดสอบ',
    image: '/site/logo.jpg',
  },
};
