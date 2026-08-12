import { NgFor, NgIf } from '@angular/common';
import { Component, Input } from '@angular/core';

import { Article, Pager } from '../../core/models';
import { ArticlePreviewComponent } from './article-preview.component';
import { ListPaginationComponent } from './list-pagination.component';

/** Ported from src/components/ArticleList.js; shared by the home and profile feeds. */
@Component({
  selector: 'app-article-list',
  standalone: true,
  imports: [NgFor, NgIf, ArticlePreviewComponent, ListPaginationComponent],
  template: `
    <div class="article-preview" *ngIf="!articles">Loading...</div>

    <div class="article-preview" *ngIf="articles && articles.length === 0">
      No articles are here... yet.
    </div>

    <div *ngIf="articles && articles.length > 0">
      <app-article-preview
        *ngFor="let article of articles; trackBy: trackBySlug"
        [article]="article"
      ></app-article-preview>

      <app-list-pagination
        [pager]="pager"
        [articlesCount]="articlesCount"
        [currentPage]="currentPage"
        [limit]="limit"
      ></app-list-pagination>
    </div>
  `,
})
export class ArticleListComponent {
  /** `null` while the request is in flight, which React rendered as "Loading...". */
  @Input() articles: Article[] | null = null;
  @Input() articlesCount = 0;
  @Input() currentPage = 0;
  @Input() pager: Pager | null = null;
  @Input() limit = 10;

  trackBySlug(_index: number, article: Article): string {
    return article.slug;
  }
}
