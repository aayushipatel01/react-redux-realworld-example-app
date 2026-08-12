import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { Article, ArticleResponse, ArticlesResponse, Pager } from './models';

/** Same query string builder as `limit` in src/agent.js. */
const limit = (count: number, page?: number): string =>
  `limit=${count}&offset=${page ? page * count : 0}`;

const encode = encodeURIComponent;

/** Angular equivalent of the `Articles` object in src/agent.js. */
@Injectable({ providedIn: 'root' })
export class ArticlesService {
  private readonly api = inject(ApiService);

  all(page?: number): Observable<ArticlesResponse> {
    return this.api.get<ArticlesResponse>(`/articles?${limit(10, page)}`);
  }

  byTag(tag: string, page?: number): Observable<ArticlesResponse> {
    return this.api.get<ArticlesResponse>(`/articles?tag=${encode(tag)}&${limit(10, page)}`);
  }

  /** React's `Articles.feed` took no page argument, so paging the feed refetched page 1. */
  feed(): Observable<ArticlesResponse> {
    return this.api.get<ArticlesResponse>('/articles/feed?limit=10&offset=0');
  }

  favorite(slug: string): Observable<ArticleResponse<Article>> {
    return this.api.post<ArticleResponse<Article>>(`/articles/${slug}/favorite`, null);
  }

  unfavorite(slug: string): Observable<ArticleResponse<Article>> {
    return this.api.delete<ArticleResponse<Article>>(`/articles/${slug}/favorite`);
  }

  /** Resolves the `pager` descriptor the React components passed as a function. */
  query(pager: Pager, page?: number): Observable<ArticlesResponse> {
    switch (pager.type) {
      case 'feed':
        return this.feed();
      case 'byTag':
        return this.byTag(pager.tag, page);
      case 'all':
        return this.all(page);
    }
  }
}
