# Conduit — Angular + NgRx port

Incremental migration of the React 16 + Redux RealWorld app (`../src`) to Angular 18 +
NgRx 18. This first slice ports **authentication only** (login, register, JWT persistence,
error rendering, post-auth redirect) and exists to establish the conversion pattern that
Home, Article, Editor, Profile and Settings will follow.

## Run

```bash
npm install
npm start     # ng serve -> http://localhost:4200
npm test      # karma/jasmine unit tests
npm run build
```

`apiRoot` in `src/environments/environment.ts` points at `https://api.realworld.show/api`,
the community-hosted RealWorld backend. The URL from `src/agent.js`
(`https://conduit.productionready.io/api`) is offline: it redirects to
`https://api.realworld.io/api`, which returns HTTP 530. `API_ROOT` is an `InjectionToken`,
so tests and other environments can override it.

The Conduit stylesheet is vendored at `src/styles/conduit.css` (imported from
`src/styles.css`) because the `//demo.productionready.io/main.css` host referenced by
`public/index.html` is offline too.

## The conversion pattern

| React / Redux | Angular / NgRx | This slice |
| --- | --- | --- |
| `agent.js` request helpers (`requests.get/post/...` + `responseBody`) | `ApiService` wrapping `HttpClient` (which already returns the body) | `core/api.service.ts` |
| `agent.js` domain object (`Auth`, `Articles`, ...) | one injectable service per domain, returning `Observable`s | `core/auth.service.ts` |
| `tokenPlugin` / `setToken` + module-level `token` | `HttpInterceptorFn` reading a `JwtService` | `core/token.interceptor.ts`, `core/jwt.service.ts` |
| `constants/actionTypes.js` | `store/action-types.ts` re-used as `createAction` types | same string values, so behavior is comparable 1:1 |
| action dispatched with a **promise payload** (`dispatch({ type: LOGIN, payload: agent.Auth.login(...) })`) | a `*_REQUESTED` action + an **effect** that emits `ASYNC_START` → `ASYNC_END` → the resolved action | `store/auth.effects.ts` |
| `promiseMiddleware` | `promiseEffect()` helper: `ASYNC_START`, stale-response drop via `viewChangeCounter`, `skipTracking` bypass, error body attached as `payload` with `error: true` | `store/promise-effect.ts` |
| `localStorageMiddleware` | `dispatch: false` effect on `LOGIN`/`REGISTER`/`LOGOUT` calling `JwtService` | `localStorageEffect` |
| `reducers/*.js` switch statements | `createReducer` + `on(...)`, same branches in the same order | `store/auth.reducer.ts`, `store/common.reducer.ts` |
| `mapStateToProps` in a `connect()` container | component injecting `Store` and composing a `vm$` from selectors | `components/login`, `components/register` |
| `mapDispatchToProps` | component methods calling `store.dispatch(...)` | same |
| `componentWillUnmount` → `*_PAGE_UNLOADED` | `ngOnDestroy` dispatching the same action | same |
| presentational component taking props | standalone component with `@Input()`s | `components/list-errors` |
| `common.redirectTo` + `push()` in `App.js` | effect selecting `redirectTo`, `router.navigateByUrl`, then `REDIRECT` | `redirectEffect` |
| `<Route>` tree in `App.js` | `app.routes.ts` + `provideRouter` | `/`, `/login`, `/register` |
| store creation in `store.js` | `provideStore` / `provideEffects` / `provideRouterStore` in `app.config.ts` | same |

### Why `*_REQUESTED` actions exist

Redux used one action type for both the request (payload = promise) and the result
(payload = resolved value). NgRx effects need a distinct trigger, so each async action gets
a `_REQUESTED` sibling (`LOGIN_REQUESTED` → `LOGIN`). The **resolved** action keeps the
original type name and shape (`payload`, `error`), so the ported reducers are a literal
translation of the React ones.

### Porting the next slice

1. Add the domain service in `core/` mirroring the matching `agent.js` object.
2. Add action types (`_REQUESTED` + resolved) in `store/action-types.ts` / `*.actions.ts`.
3. Translate the reducer branch-for-branch; register it in `provideStore`.
4. Wrap each API call in `promiseEffect()` so `ASYNC_START`/`ASYNC_END`/stale-response
   semantics stay identical to the middleware.
5. Split each `connect()`ed component into a store-driven container and `@Input()`-driven
   presentational children.

## Not in this slice

`Header`, `Home`, `Article`, `Editor`, `Profile`, `Settings`, tags, comments and pagination.
`HomeComponent` here is a placeholder so the post-login `redirectTo: '/'` has a target, and
`AppComponent` renders a minimal nav rather than the full ported `Header`.
