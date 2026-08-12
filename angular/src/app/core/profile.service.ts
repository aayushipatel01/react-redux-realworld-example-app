import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { ArticlesResponse, ProfileResponse } from './models';

const encode = encodeURIComponent;

/** Same helper as `limit` in src/agent.js. */
const limit = (count: number, page?: number): string =>
  `limit=${count}&offset=${page ? page * count : 0}`;

/**
 * Angular equivalent of the `Profile` object in src/agent.js, plus the two
 * `Articles` queries the profile pages issue (`agent.Articles.byAuthor` and
 * `agent.Articles.favoritedBy`); they live here so the Profile slice owns every
 * request it makes without colliding with the Home feed's articles service.
 */
@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly api = inject(ApiService);

  get(username: string): Observable<ProfileResponse> {
    return this.api.get<ProfileResponse>(`/profiles/${username}`);
  }

  follow(username: string): Observable<ProfileResponse> {
    return this.api.post<ProfileResponse>(`/profiles/${username}/follow`);
  }

  unfollow(username: string): Observable<ProfileResponse> {
    return this.api.delete<ProfileResponse>(`/profiles/${username}/follow`);
  }

  articlesByAuthor(author: string, page?: number): Observable<ArticlesResponse> {
    return this.api.get<ArticlesResponse>(
      `/articles?author=${encode(author)}&${limit(5, page)}`,
    );
  }

  articlesFavoritedBy(author: string, page?: number): Observable<ArticlesResponse> {
    return this.api.get<ArticlesResponse>(
      `/articles?favorited=${encode(author)}&${limit(5, page)}`,
    );
  }
}
