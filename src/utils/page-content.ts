import { PageContent } from '@/models/clinic/page-config/page-content';
import { PublicPageText } from '@/models/public/public-doctor-profile';

const cleanText = (text?: PublicPageText): PublicPageText => ({
  bio: text?.bio?.trim() || null,
  patientMessage: text?.patientMessage?.trim() || null,
  patientPromise: text?.patientPromise?.trim() || null,
});

// The API leaves out empty values. With every value in its place, two versions of a page can be compared.
export function toPageContent(source: Partial<PageContent>): PageContent {
  return {
    pageTemplate: source.pageTemplate ?? 0,
    pageSections: (source.pageSections ?? []).map(({ sectionKey, isEnabled }) => ({ sectionKey, isEnabled })),
    pageTextAr: cleanText(source.pageTextAr),
    pageTextEn: cleanText(source.pageTextEn),
    portfolioItems: (source.portfolioItems ?? [])
      .map(({ itemType, title, text, url, hasConsent }) => ({ itemType, title: title || null, text: text || null, url: url || null, hasConsent: !!hasConsent }))
      .sort((a, b) => a.itemType - b.itemType),
  };
}

export function isSamePage(a: Partial<PageContent>, b: Partial<PageContent>): boolean {
  return JSON.stringify(toPageContent(a)) === JSON.stringify(toPageContent(b));
}
