import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { ArticleFields, ArticleResponse } from './models';

/**
 * The `Articles.get`, `Articles.create` and `Articles.update` calls of the `Articles`
 * object in src/agent.js — the only endpoints the editor slice uses.
 */
@Injectable({ providedIn: 'root' })
export class EditorService {
  private readonly api = inject(ApiService);

  get(slug: string): Observable<ArticleResponse> {
    return this.api.get<ArticleResponse>(`/articles/${slug}`);
  }

  create(article: ArticleFields): Observable<ArticleResponse> {
    return this.api.post<ArticleResponse>('/articles', { article });
  }

  /** `omitSlug` in src/agent.js dropped the slug from the body but kept it in the URL. */
  update(slug: string, article: ArticleFields): Observable<ArticleResponse> {
    return this.api.put<ArticleResponse>(`/articles/${slug}`, {
      article: { ...article, slug: undefined },
    });
  }
}
