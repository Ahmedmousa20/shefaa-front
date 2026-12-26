// The answer of GET /public/doctors/{slug} (PublicDoctorProfileModel in the API)
export interface PublicDoctorProfile {
  displayName: string;
  specialtyName: string;
  specialtyNameAr?: string;
  academicTitle?: string;
  photoUrl?: string;
  yearsOfExperience: number;
  whatsapp?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  pageTemplate: number;
  branchesCount: number;
  qualifications: string[];
  services: string[];
  branches: PublicBranch[];
  portfolioItems: PublicPortfolioItem[];
  pageSections: PublicPageSection[];
  pageTextAr?: PublicPageText;
  pageTextEn?: PublicPageText;
}

export interface PublicBranch {
  id: number;
  name: string;
  cityName?: string;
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

export interface PublicPortfolioItem {
  itemType: number;
  content: string;
  sortOrder: number;
}

export interface PublicPageSection {
  sectionKey: string;
  sortOrder: number;
  isEnabled: boolean;
}

export interface PublicPageText {
  language: string;
  bio?: string;
  patientMessage?: string;
  patientPromise?: string;
}
