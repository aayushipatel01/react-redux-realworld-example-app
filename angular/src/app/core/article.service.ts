import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { ArticleResponse } from './models';

/** Angular equivalent of the `Articles` calls the article page makes in src/agent.js. */
@Injectable({ providedIn: 'root' })
export class ArticleService {
  private readonly api = inject(ApiService);

  get(slug: string): Observable<ArticleResponse> {
    return this.api.get<ArticleResponse>(`/articles/${slug}`);
  }

  del(slug: string): Observable<void> {
    return this.api.delete<void>(`/articles/${slug}`);
  }
}
