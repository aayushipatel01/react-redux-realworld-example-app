import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { JwtService } from './jwt.service';

/** Angular equivalent of `tokenPlugin` in src/agent.js. */
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(JwtService).getToken();

  if (token) {
    return next(req.clone({ setHeaders: { authorization: `Token ${token}` } }));
  }

  return next(req);
};
