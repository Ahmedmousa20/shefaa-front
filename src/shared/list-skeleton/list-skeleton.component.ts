import { Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Skeleton } from 'primeng/skeleton';

// Placeholder rows while a list loads for the first time
@Component({
  selector: 'app-list-skeleton',
  imports: [TranslatePipe, Skeleton],
  templateUrl: './list-skeleton.component.html',
  styleUrl: './list-skeleton.component.scss',
})
export class ListSkeletonComponent {
  readonly rows = input(4);
  protected readonly rowList = computed(() => Array.from({ length: this.rows() }, (_, i) => i));
}
