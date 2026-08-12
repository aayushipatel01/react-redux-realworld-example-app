import { NgFor } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';

import { Article } from '../../core/models';
import {
  articleFavoritedRequested,
  articleUnfavoritedRequested,
} from '../../store/article-list.actions';

const FAVORITED_CLASS = 'btn btn-sm btn-primary';
const NOT_FAVORITED_CLASS = 'btn btn-sm btn-outline-primary';

/** Ported from src/components/ArticlePreview.js; shared by the home and profile feeds. */
@Component({
  selector: 'app-article-preview',
  standalone: true,
  imports: [NgFor, RouterLink],
  templateUrl: './article-preview.component.html',
})
export class ArticlePreviewComponent {
  @Input({ required: true }) article!: Article;

  private readonly store = inject(Store);

  get favoriteButtonClass(): string {
    return this.article.favorited ? FAVORITED_CLASS : NOT_FAVORITED_CLASS;
  }

  get createdAt(): string {
    return new Date(this.article.createdAt).toDateString();
  }

  handleClick(): void {
    const { slug, favorited } = this.article;

    this.store.dispatch(
      favorited ? articleUnfavoritedRequested({ slug }) : articleFavoritedRequested({ slug }),
    );
  }
}
