import { PortfolioItemType } from '@/enums/portfolio-item-type.enum';

// The answer of GET /public/doctors/{slug} (PublicDoctorProfileModel in the API)
export interface PublicDoctorProfile {
  displayName: string;
  specialtyName: string;
  specialtyNameAr?: string;
  academicTitle?: string;
  bio?: string;
  photoUrl?: string;
  yearsOfExperience: number;
  whatsapp?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  pageTemplate: number;
  autoConfirmOnline: boolean;
  bookingWindowDays: number;
  acceptCash: boolean;
  acceptElectronic: boolean;
  // The consent is asked for only when messages are really sent
  isWhatsAppConnected: boolean;
  branchesCount: number;
  qualifications: string[];
  services: string[];
  branches: PublicBranch[];
  portfolioItems: PortfolioEntry[];
  // In the order of the page
  pageSections: PublicPageSection[];
  pageTextAr?: PublicPageText;
  pageTextEn?: PublicPageText;
}

export interface PublicBranch {
  id: number;
  name: string;
  cityName?: string;
  cityNameAr?: string;
  address?: string;
  consultationFee: number;
  followupFee: number;
  consultationDuration: number;
  followupDuration: number;
  activeDaysCount: number;
  workingDays: PublicWorkingDay[];
}

export interface PublicWorkingDay {
  dayOfWeek: number;
  isActive: boolean;
  fromTime: string;
  toTime: string;
}

// Video: url. Achievement: text is the number. Review: title is the patient's name. FAQ: title is the question.
export interface PortfolioEntry {
  itemType: PortfolioItemType;
  title?: string | null;
  text?: string | null;
  url?: string | null;
  hasConsent?: boolean;
}

export interface PublicPageSection {
  sectionKey: string;
  isEnabled: boolean;
}

export interface PublicPageText {
  bio?: string | null;
  patientMessage?: string | null;
  patientPromise?: string | null;
}
