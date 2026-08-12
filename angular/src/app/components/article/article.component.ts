import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { Component, Input, OnDestroy, OnInit, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, combineLatest, map } from 'rxjs';

import { Article, Comment, User } from '../../core/models';
import {
  addCommentRequested,
  articlePageLoadedRequested,
  articlePageUnloaded,
  deleteArticleRequested,
  deleteCommentRequested,
} from '../../store/article.actions';
import {
  selectArticle,
  selectArticleCommentErrors,
  selectArticleComments,
  selectCurrentUser,
} from '../../store/selectors';
import { ArticleMetaComponent } from './article-meta.component';
import { CommentContainerComponent } from './comment-container.component';
import { MarkdownPipe } from './markdown.pipe';

interface ArticleViewModel {
  article: Article | null;
  comments: Comment[];
  commentErrors: { [key: string]: string[] } | null;
  currentUser: User | null;
  canModify: boolean;
}

/** Ported from src/components/Article/index.js. */
@Component({
  selector: 'app-article',
  standalone: true,
  imports: [
    AsyncPipe,
    NgFor,
    NgIf,
    ArticleMetaComponent,
    CommentContainerComponent,
    MarkdownPipe,
  ],
  templateUrl: './article.component.html',
})
export class ArticleComponent implements OnInit, OnDestroy {
  private readonly store = inject(Store);

  /** The `article/:id` route param, which carries the article slug. */
  @Input({ required: true }) id!: string;

  readonly vm$: Observable<ArticleViewModel> = combineLatest([
    this.store.select(selectArticle),
    this.store.select(selectArticleComments),
    this.store.select(selectArticleCommentErrors),
    this.store.select(selectCurrentUser),
  ]).pipe(
    map(([article, comments, commentErrors, currentUser]) => ({
      article,
      comments,
      commentErrors,
      currentUser,
      canModify: !!currentUser && !!article && currentUser.username === article.author.username,
    })),
  );

  ngOnInit(): void {
    this.store.dispatch(articlePageLoadedRequested({ slug: this.id }));
  }

  deleteArticle(): void {
    this.store.dispatch(deleteArticleRequested({ slug: this.id }));
  }

  addComment(body: string): void {
    this.store.dispatch(addCommentRequested({ slug: this.id, body }));
  }

  deleteComment(commentId: number): void {
    this.store.dispatch(deleteCommentRequested({ slug: this.id, commentId }));
  }

  ngOnDestroy(): void {
    this.store.dispatch(articlePageUnloaded());
  }
}
