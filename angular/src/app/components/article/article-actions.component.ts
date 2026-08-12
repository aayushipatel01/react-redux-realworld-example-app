import { NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Article } from '../../core/models';

/** Ported from src/components/Article/ArticleActions.js. */
@Component({
  selector: 'app-article-actions',
  standalone: true,
  imports: [NgIf, RouterLink],
  template: `
    <span>
      <ng-container *ngIf="canModify">
        <a
          [routerLink]="['/editor', article.slug]"
          class="btn btn-outline-secondary btn-sm"
        >
          <i class="ion-edit"></i> Edit Article
        </a>

        <button class="btn btn-outline-danger btn-sm" (click)="deleteArticle.emit()">
          <i class="ion-trash-a"></i> Delete Article
        </button>
      </ng-container>
    </span>
  `,
})
export class ArticleActionsComponent {
  @Input({ required: true }) article!: Article;
  @Input() canModify = false;
  @Output() readonly deleteArticle = new EventEmitter<void>();
}
