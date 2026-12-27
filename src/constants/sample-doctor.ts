import { PageTemplate } from '@/enums/page-template.enum';
import { PortfolioItemType } from '@/enums/portfolio-item-type.enum';
import { PublicDoctorProfile } from '@/models/public/public-doctor-profile';

// The name of each template in the link /sample/<name>
export const SAMPLE_TEMPLATES: Record<PageTemplate, string> = {
  [PageTemplate.Basic]: 'basic',
  [PageTemplate.Clinical]: 'clinical',
  [PageTemplate.Studio]: 'studio',
};

const WORKING_DAYS = Array.from({ length: 7 }, (_, dayOfWeek) => ({ dayOfWeek, isActive: dayOfWeek !== 6, fromTime: '17:00:00', toTime: '21:00:00' }));

// An invented doctor, for the company pages. The texts are in the translation files under SAMPLE.
export function sampleDoctor(pageTemplate: PageTemplate, text: (key: string) => string): PublicDoctorProfile {
  const branch = { consultationFee: 400, followupFee: 200, consultationDuration: 20, followupDuration: 20, activeDaysCount: 6, workingDays: WORKING_DAYS };
  const pageText = { bio: text('BIO'), patientMessage: text('MESSAGE'), patientPromise: text('PROMISE') };
  return {
    displayName: text('NAME'),
    specialtyName: text('SPECIALTY'),
    specialtyNameAr: text('SPECIALTY'),
    yearsOfExperience: 12,
    pageTemplate,
    autoConfirmOnline: false,
    bookingWindowDays: 14,
    acceptCash: true,
    acceptElectronic: false,
    isWhatsAppConnected: false,
    branchesCount: 2,
    qualifications: [text('DEGREE_1'), text('DEGREE_2')],
    services: [1, 2, 3, 4].map((index) => text(`SERVICE_${index}`)),
    branches: [
      { ...branch, id: 1, name: text('BRANCH_1'), cityName: text('CITY'), cityNameAr: text('CITY'), address: text('ADDRESS_1') },
      { ...branch, id: 2, name: text('BRANCH_2'), cityName: text('CITY'), cityNameAr: text('CITY'), address: text('ADDRESS_2'), consultationFee: 350 },
    ],
    portfolioItems: [1, 2].map((index) => ({ itemType: PortfolioItemType.Faq, title: text(`QUESTION_${index}`), text: text(`ANSWER_${index}`) })),
    pageSections: ['hero', 'services', 'clinics', 'about', 'faq', 'booking'].map((sectionKey) => ({ sectionKey, isEnabled: true })),
    pageTextAr: pageText,
    pageTextEn: pageText,
  };
}
