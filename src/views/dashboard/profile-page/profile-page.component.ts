import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { finalize } from 'rxjs';
import { HasUnsavedChanges } from '@/guards/unsaved-changes-guard';
import { PageContent, PageEditor } from '@/models/clinic/page-config/page-content';
import { PublicDoctorProfile, PublicPageText } from '@/models/public/public-doctor-profile';
import { LocaleDatePipe } from '@/pipes/locale-date.pipe';
import { AuthService } from '@/services/auth/auth.service';
import { PageEditorService } from '@/services/clinic/page-editor.service';
import { ToastService } from '@/services/shared/toast-service.service';
import { EmptyStateComponent } from '@/shared/empty-state/empty-state.component';
import { ListSkeletonComponent } from '@/shared/list-skeleton/list-skeleton.component';
import { PageHeaderComponent } from '@/shared/page-header/page-header.component';
import { getApiErrorKey } from '@/utils/api-response';
import { isSamePage, toPageContent } from '@/utils/page-content';
import { DraftPreviewComponent } from './draft-preview/draft-preview.component';
import { PageTextsComponent } from './page-texts/page-texts.component';
import { PortfolioEditorComponent } from './portfolio-editor/portfolio-editor.component';
import { SectionListComponent } from './section-list/section-list.component';
import { TemplatePickerComponent } from './template-picker/template-picker.component';

// The doctor changes a draft of the public page, sees it beside the form, and publishes it
@Component({
  selector: 'app-profile-page',
  imports: [
    TranslatePipe, LocaleDatePipe, EmptyStateComponent, ListSkeletonComponent, PageHeaderComponent,
    DraftPreviewComponent, PageTextsComponent, PortfolioEditorComponent, SectionListComponent, TemplatePickerComponent,
  ],
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.scss',
  host: { '(window:beforeunload)': 'warnBeforeUnload($event)' },
})
export class ProfilePageComponent implements HasUnsavedChanges {
  private pageEditor = inject(PageEditorService);
  private toast = inject(ToastService);
  private user = toSignal(inject(AuthService).user$);

  protected readonly editor = signal<PageEditor | null>(null);
  protected readonly content = signal<PageContent>(toPageContent({}));
  protected readonly failed = signal(false);
  protected readonly busy = signal<'draft' | 'publish' | null>(null);
  protected readonly slug = computed(() => this.user()?.slug ?? '');
  protected readonly isDirty = computed(() => !!this.editor() && !isSamePage(this.content(), this.editor()!.content));
  // Patients see something else
  protected readonly isUnpublished = computed(() => !!this.editor() && !isSamePage(this.content(), this.editor()!.page));
  // The published page with the draft over it
  protected readonly preview = computed<PublicDoctorProfile>(() => ({ ...this.editor()!.page, ...toPageContent(this.content()) }));

  constructor() {
    this.load();
  }

  hasUnsavedChanges(): boolean {
    return this.isDirty();
  }

  protected load(): void {
    this.failed.set(false);
    this.pageEditor.load().subscribe({ next: (editor) => this.show(editor), error: () => this.failed.set(true) });
  }

  protected change(change: Partial<PageContent>): void {
    this.content.update((content) => ({ ...content, ...change }));
  }

  protected changeText(text: Partial<Record<'pageTextAr' | 'pageTextEn', PublicPageText>>): void {
    this.change(text);
  }

  protected save(action: 'draft' | 'publish'): void {
    if (this.busy()) return;
    this.busy.set(action);
    const content = toPageContent(this.content());
    const request = action === 'draft' ? this.pageEditor.saveDraft(content) : this.pageEditor.publish(content);
    request.pipe(finalize(() => this.busy.set(null))).subscribe({
      next: (editor) => {
        this.show(editor);
        this.toast.show('success', action === 'draft' ? 'PROFILE_PAGE.DRAFT_SAVED' : 'PROFILE_PAGE.PUBLISHED');
      },
      error: (error) => this.toast.show('error', getApiErrorKey(error, 'COMMON.ERROR_OCCURRED')),
    });
  }

  protected warnBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.isDirty()) event.preventDefault();
  }

  private show(editor: PageEditor): void {
    this.editor.set(editor);
    this.content.set(toPageContent(editor.content));
  }
}
