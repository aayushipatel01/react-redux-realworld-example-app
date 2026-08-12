import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Article } from '../../core/models';
import { ArticleActionsComponent } from './article-actions.component';

/** Ported from src/components/Article/ArticleMeta.js. */
@Component({
  selector: 'app-article-meta',
  standalone: true,
  imports: [RouterLink, ArticleActionsComponent],
  template: `
    <div class="article-meta">
      <a [routerLink]="['/@' + article.author.username]">
        <img [src]="article.author.image" [alt]="article.author.username" />
      </a>

      <div class="info">
        <a [routerLink]="['/@' + article.author.username]" class="author">
          {{ article.author.username }}
        </a>
        <span class="date">{{ createdAt }}</span>
      </div>

      <app-article-actions
        [canModify]="canModify"
        [article]="article"
        (deleteArticle)="deleteArticle.emit()"
      ></app-article-actions>
    </div>
  `,
})
export class ArticleMetaComponent {
  @Input({ required: true }) article!: Article;
  @Input() canModify = false;
  @Output() readonly deleteArticle = new EventEmitter<void>();

  get createdAt(): string {
    return new Date(this.article.createdAt).toDateString();
  }
}
