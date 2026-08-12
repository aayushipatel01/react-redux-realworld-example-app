import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { CommentResponse, CommentsResponse } from './models';

/** Angular equivalent of the `Comments` object in src/agent.js. */
@Injectable({ providedIn: 'root' })
export class CommentsService {
  private readonly api = inject(ApiService);

  forArticle(slug: string): Observable<CommentsResponse> {
    return this.api.get<CommentsResponse>(`/articles/${slug}/comments`);
  }

  create(slug: string, comment: { body: string }): Observable<CommentResponse> {
    return this.api.post<CommentResponse>(`/articles/${slug}/comments`, { comment });
  }

  delete(slug: string, commentId: number): Observable<void> {
    return this.api.delete<void>(`/articles/${slug}/comments/${commentId}`);
  }
}
