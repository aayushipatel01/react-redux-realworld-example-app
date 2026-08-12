import { NgFor, NgIf } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { Store } from '@ngrx/store';

import { Pager } from '../../core/models';
import { setPageRequested } from '../../store/article-list.actions';

/** Ported from src/components/ListPagination.js; shared by the home and profile feeds. */
@Component({
  selector: 'app-list-pagination',
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <nav *ngIf="articlesCount > limit">
      <ul class="pagination">
        <li
          *ngFor="let page of range"
          [class]="page === currentPage ? 'page-item active' : 'page-item'"
          (click)="setPage(page)"
        >
          <a class="page-link" href="">{{ page + 1 }}</a>
        </li>
      </ul>
    </nav>
  `,
})
export class ListPaginationComponent {
  @Input() articlesCount = 0;
  @Input() currentPage = 0;
  @Input() pager: Pager | null = null;
  /** React hard-coded a page size of 10 here, even for the profile feeds' 5-per-page lists. */
  @Input() limit = 10;

  private readonly store = inject(Store);

  get range(): number[] {
    return Array.from({ length: Math.ceil(this.articlesCount / this.limit) }, (_, i) => i);
  }

  setPage(page: number): void {
    this.store.dispatch(setPageRequested({ page, pager: this.pager }));
  }
}
