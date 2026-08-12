import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { TagsResponse } from './models';

/** Angular equivalent of the `Tags` object in src/agent.js. */
@Injectable({ providedIn: 'root' })
export class TagsService {
  private readonly api = inject(ApiService);

  getAll(): Observable<TagsResponse> {
    return this.api.get<TagsResponse>('/tags');
  }
}
