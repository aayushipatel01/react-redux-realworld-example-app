import { AsyncPipe, NgIf } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, combineLatest, map, take } from 'rxjs';

import { Pager } from '../../core/models';
import {
  applyTagFilterRequested,
  homePageLoadedRequested,
  homePageUnloaded,
} from '../../store/home.actions';
import { selectAppName, selectHomeTags, selectToken } from '../../store/selectors';
import { BannerComponent } from './banner.component';
import { MainViewComponent } from './main-view.component';
import { TagsComponent } from './tags.component';

interface HomeViewModel {
  appName: string;
  token: string | null;
  tags: string[] | null;
}

/** Ported from src/components/Home/index.js. */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [AsyncPipe, NgIf, BannerComponent, MainViewComponent, TagsComponent],
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit, OnDestroy {
  private readonly store = inject(Store);

  readonly vm$: Observable<HomeViewModel> = combineLatest([
    this.store.select(selectAppName),
    this.store.select(selectToken),
    this.store.select(selectHomeTags),
  ]).pipe(map(([appName, token, tags]) => ({ appName, token, tags })));

  /** `componentWillMount` chose the tab and the pager from the presence of a token. */
  ngOnInit(): void {
    this.store
      .select(selectToken)
      .pipe(take(1))
      .subscribe((token) => {
        const tab = token ? 'feed' : 'all';
        const pager: Pager = token ? { type: 'feed' } : { type: 'all' };

        this.store.dispatch(homePageLoadedRequested({ tab, pager }));
      });
  }

  clickTag(tag: string): void {
    this.store.dispatch(applyTagFilterRequested({ tag }));
  }

  ngOnDestroy(): void {
    this.store.dispatch(homePageUnloaded());
  }
}
