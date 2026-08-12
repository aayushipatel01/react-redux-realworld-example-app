/** Ported from src/constants/actionTypes.js (actions used by the app shell). */
export const APP_LOAD = 'APP_LOAD';
export const REDIRECT = 'REDIRECT';
export const LOGIN = 'LOGIN';
export const LOGOUT = 'LOGOUT';
export const REGISTER = 'REGISTER';
export const ARTICLE_SUBMITTED = 'ARTICLE_SUBMITTED';
export const SETTINGS_SAVED = 'SETTINGS_SAVED';
export const DELETE_ARTICLE = 'DELETE_ARTICLE';
export const ARTICLE_PAGE_UNLOADED = 'ARTICLE_PAGE_UNLOADED';
export const EDITOR_PAGE_UNLOADED = 'EDITOR_PAGE_UNLOADED';
export const HOME_PAGE_UNLOADED = 'HOME_PAGE_UNLOADED';
export const PROFILE_PAGE_UNLOADED = 'PROFILE_PAGE_UNLOADED';
export const PROFILE_FAVORITES_PAGE_UNLOADED = 'PROFILE_FAVORITES_PAGE_UNLOADED';
export const SETTINGS_PAGE_UNLOADED = 'SETTINGS_PAGE_UNLOADED';
export const LOGIN_PAGE_UNLOADED = 'LOGIN_PAGE_UNLOADED';
export const REGISTER_PAGE_UNLOADED = 'REGISTER_PAGE_UNLOADED';
export const ASYNC_START = 'ASYNC_START';
export const ASYNC_END = 'ASYNC_END';
export const UPDATE_FIELD_AUTH = 'UPDATE_FIELD_AUTH';
export const UPDATE_FIELD_EDITOR = 'UPDATE_FIELD_EDITOR';
export const EDITOR_PAGE_LOADED = 'EDITOR_PAGE_LOADED';
export const ADD_TAG = 'ADD_TAG';
export const REMOVE_TAG = 'REMOVE_TAG';

/**
 * In Redux a single action type carried a promise payload on the way in and the
 * resolved payload on the way out. NgRx effects need a distinct trigger, so each
 * async action gets a `_REQUESTED` counterpart; the resolved action keeps the
 * original type above so reducer behavior is identical.
 */
export const APP_LOAD_REQUESTED = 'APP_LOAD_REQUESTED';
export const LOGIN_REQUESTED = 'LOGIN_REQUESTED';
export const REGISTER_REQUESTED = 'REGISTER_REQUESTED';
export const SETTINGS_SAVED_REQUESTED = 'SETTINGS_SAVED_REQUESTED';
export const EDITOR_PAGE_LOADED_REQUESTED = 'EDITOR_PAGE_LOADED_REQUESTED';
export const ARTICLE_SUBMITTED_REQUESTED = 'ARTICLE_SUBMITTED_REQUESTED';

/**
 * React dispatched ARTICLE_SUBMITTED / EDITOR_PAGE_LOADED with `error: true` and the error
 * body as payload, which made `common.js` read `payload.article.slug` off an error body and
 * throw. The editor slice routes submit failures through their own type instead so the
 * `common` reducer only ever sees a successful submission (see editor.effects.ts).
 */
export const ARTICLE_SUBMIT_FAILED = 'ARTICLE_SUBMIT_FAILED';
