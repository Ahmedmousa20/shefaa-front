import { Component, computed, ElementRef, inject, model, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PortfolioItemType } from '@/enums/portfolio-item-type.enum';
import { PortfolioEntry } from '@/models/public/public-doctor-profile';
import { SegmentedComponent } from '@/shared/segmented/segmented.component';
import { EditorCardComponent } from '../editor-card/editor-card.component';
import { PortfolioFormComponent } from './portfolio-form/portfolio-form.component';

const MAX_ITEMS = 20;

// Videos, achievements, photos, reviews and questions of the page
@Component({
  selector: 'app-portfolio-editor',
  imports: [TranslatePipe, SegmentedComponent, EditorCardComponent, PortfolioFormComponent],
  templateUrl: './portfolio-editor.component.html',
  styleUrl: './portfolio-editor.component.scss',
})
export class PortfolioEditorComponent {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly items = model.required<PortfolioEntry[]>();

  protected readonly types = PortfolioItemType;
  protected readonly type = signal(PortfolioItemType.Video);
  // The entry in the form: null is a new one, undefined is a closed form
  protected readonly editing = signal<PortfolioEntry | null | undefined>(undefined);
  protected readonly entries = computed(() => this.items().filter((item) => item.itemType === this.type()));
  protected readonly isFull = computed(() => this.entries().length >= MAX_ITEMS);
  protected readonly tabs = [
    { label: 'PROFILE_PAGE.PORTFOLIO_VIDEO', value: PortfolioItemType.Video },
    { label: 'PROFILE_PAGE.PORTFOLIO_ACHIEVEMENTS', value: PortfolioItemType.Achievement },
    { label: 'PROFILE_PAGE.PORTFOLIO_PHOTOS', value: PortfolioItemType.Photo },
    { label: 'PROFILE_PAGE.PORTFOLIO_REVIEWS', value: PortfolioItemType.Review },
    { label: 'PROFILE_PAGE.PORTFOLIO_FAQ', value: PortfolioItemType.Faq },
  ];

  protected show(type: PortfolioItemType): void {
    this.type.set(type);
    this.editing.set(undefined);
  }

  protected keep(entry: PortfolioEntry): void {
    const old = this.editing();
    this.items.update((items) => (old ? items.map((item) => (item === old ? entry : item)) : [...items, entry]));
    this.close();
  }

  protected close(): void {
    this.editing.set(undefined);
    setTimeout(() => this.host.nativeElement.querySelector<HTMLElement>('.add')?.focus());
  }

  protected remove(entry: PortfolioEntry): void {
    this.items.update((items) => items.filter((item) => item !== entry));
    this.close();
  }

  // The order inside its own kind
  protected moveUp(entry: PortfolioEntry): void {
    const entries = [...this.entries()];
    const index = entries.indexOf(entry);
    [entries[index - 1], entries[index]] = [entries[index], entries[index - 1]];
    this.items.update((items) => [...items.filter((item) => item.itemType !== this.type()), ...entries]);
  }

  protected name(entry: PortfolioEntry): string {
    return entry.title || entry.url || '';
  }
}
