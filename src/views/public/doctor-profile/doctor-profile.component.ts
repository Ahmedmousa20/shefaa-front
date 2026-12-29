import { booleanAttribute, Component, computed, ElementRef, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { PortfolioItemType } from '@/enums/portfolio-item-type.enum';
import { PortfolioEntry, PublicDoctorProfile } from '@/models/public/public-doctor-profile';
import { LanguageService } from '@/services/shared/language.service';
import { BrandLogoComponent } from '@/shared/brand-logo/brand-logo.component';
import { LanguageSwitchComponent } from '@/shared/language-switch/language-switch.component';
import { videoPlayerUrl } from '@/utils/video-url';
import { whatsappUrl } from '@/utils/whatsapp-url';
import { PageAboutComponent } from '../page-about/page-about.component';
import { PageBookingComponent } from '../page-booking/page-booking.component';
import { PageClinicsComponent } from '../page-clinics/page-clinics.component';
import { PageHeroComponent } from '../page-hero/page-hero.component';
import { PagePortfolioComponent } from '../page-portfolio/page-portfolio.component';
import { PageSectionComponent } from '../page-section/page-section.component';

const PORTFOLIO_SECTIONS: Record<string, PortfolioItemType> = {
  video: PortfolioItemType.Video,
  achievements: PortfolioItemType.Achievement,
  gallery: PortfolioItemType.Photo,
  reviews: PortfolioItemType.Review,
  faq: PortfolioItemType.Faq,
};
const MENU = ['services', 'clinics', 'about', 'booking'];

// The page patients see. The page editor shows the same component with the draft in it.
@Component({
  selector: 'app-doctor-profile',
  imports: [
    TranslatePipe, BrandLogoComponent, LanguageSwitchComponent, PageAboutComponent, PageBookingComponent,
    PageClinicsComponent, PageHeroComponent, PagePortfolioComponent, PageSectionComponent,
  ],
  templateUrl: './doctor-profile.component.html',
  styleUrl: './doctor-profile.component.scss',
  host: { '[attr.data-template]': 'doctor().pageTemplate' },
})
export class DoctorProfileComponent {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private languageService = inject(LanguageService);
  private language = toSignal(this.languageService.languageChanged$);

  readonly doctor = input.required<PublicDoctorProfile>();
  readonly slug = input.required<string>();
  readonly preview = input(false, { transform: booleanAttribute });

  protected readonly year = new Date().getFullYear().toString();
  protected readonly chosenBranchId = signal<number | null>(null);
  protected readonly whatsapp = computed(() => whatsappUrl(this.doctor().whatsapp));
  protected readonly text = computed(() => {
    const { pageTextAr, pageTextEn } = this.doctor();
    return (this.isArabic() ? pageTextAr : pageTextEn) ?? {};
  });
  protected readonly specialty = computed(() => {
    const { specialtyName, specialtyNameAr } = this.doctor();
    return this.isArabic() ? (specialtyNameAr ?? specialtyName) : specialtyName;
  });
  protected readonly headline = computed(() => this.text().bio || this.doctor().academicTitle || this.specialty());
  // A section shows when it is switched on and has something in it
  protected readonly sections = computed(() =>
    this.doctor()
      .pageSections.filter((section) => section.isEnabled && this.hasContent(section.sectionKey))
      .map((section) => section.sectionKey)
  );
  protected readonly menu = computed(() => MENU.filter((key) => this.sections().includes(key)));

  protected portfolioType(key: string): PortfolioItemType {
    return PORTFOLIO_SECTIONS[key];
  }

  protected entries(key: string): PortfolioEntry[] {
    const type = PORTFOLIO_SECTIONS[key];
    return this.doctor().portfolioItems.filter((item) => item.itemType === type && (type !== PortfolioItemType.Video || videoPlayerUrl(item.url)));
  }

  protected bookIn(branchId: number): void {
    this.chosenBranchId.set(branchId);
    this.goTo('booking');
  }

  protected goTo(key: string): void {
    const section = this.host.nativeElement.querySelector<HTMLElement>(`#${key}`);
    section?.scrollIntoView({ behavior: 'smooth' });
    section?.focus({ preventScroll: true });
  }

  private hasContent(key: string): boolean {
    const { services, branches } = this.doctor();
    if (key === 'services') return services.length > 0;
    if (key === 'clinics') return branches.length > 0;
    return key in PORTFOLIO_SECTIONS ? this.entries(key).length > 0 : true;
  }

  private isArabic(): boolean {
    this.language();
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC;
  }
}
