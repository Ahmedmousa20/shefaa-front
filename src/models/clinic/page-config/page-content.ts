import { PortfolioEntry, PublicDoctorProfile, PublicPageSection, PublicPageText } from '@/models/public/public-doctor-profile';

// What the page editor changes (PageContentModel in the API)
export interface PageContent {
  pageTemplate: number;
  pageSections: PublicPageSection[];
  pageTextAr: PublicPageText;
  pageTextEn: PublicPageText;
  portfolioItems: PortfolioEntry[];
}

// GET /page-editor (PageEditorModel in the API)
export interface PageEditor {
  // The draft, or the published page when there is no draft
  content: PageContent;
  hasDraft: boolean;
  publishedAt: string;
  // What patients see now
  page: PublicDoctorProfile;
}

// Between the editor and the frame of its preview
export const PAGE_PREVIEW_READY = 'page-preview-ready';
export interface PagePreviewMessage {
  slug: string;
  doctor: PublicDoctorProfile;
}
