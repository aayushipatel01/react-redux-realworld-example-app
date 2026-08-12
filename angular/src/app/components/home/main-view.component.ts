import { AsyncPipe, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, combineLatest, map } from 'rxjs';

import { Article, Pager } from '../../core/models';
import { changeTabRequested } from '../../store/home.actions';
import {
  selectArticles,
  selectArticlesCount,
  selectCurrentPage,
  selectPager,
  selectTab,
  selectTag,
  selectToken,
} from '../../store/selectors';
import { ArticleListComponent } from '../article-list/article-list.component';

interface MainViewModel {
  token: string | null;
  tab: string | null;
  tag: string | null;
  pager: Pager | null;
  articles: Article[] | null;
  articlesCount: number;
  currentPage: number;
}

/** Ported from src/components/Home/MainView.js (including its three tab components). */
@Component({
  selector: 'app-main-view',
  standalone: true,
  imports: [AsyncPipe, NgIf, ArticleListComponent],
  templateUrl: './main-view.component.html',
})
export class MainViewComponent {
  private readonly store = inject(Store);

  readonly vm$: Observable<MainViewModel> = combineLatest([
    this.store.select(selectToken),
    this.store.select(selectTab),
    this.store.select(selectTag),
    this.store.select(selectPager),
    this.store.select(selectArticles),
    this.store.select(selectArticlesCount),
    this.store.select(selectCurrentPage),
  ]).pipe(
    map(([token, tab, tag, pager, articles, articlesCount, currentPage]) => ({
      token,
      tab,
      tag,
      pager,
      articles,
      articlesCount,
      currentPage,
    })),
  );

  clickTab(event: Event, tab: 'feed' | 'all'): void {
    event.preventDefault();
    this.store.dispatch(changeTabRequested({ tab, pager: { type: tab } }));
  }
}
