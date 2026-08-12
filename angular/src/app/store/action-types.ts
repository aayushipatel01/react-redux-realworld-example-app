/** Ported from src/constants/actionTypes.js (auth-relevant subset). */
export const APP_LOAD = 'APP_LOAD';
export const REDIRECT = 'REDIRECT';
export const LOGIN = 'LOGIN';
export const LOGOUT = 'LOGOUT';
export const REGISTER = 'REGISTER';
export const LOGIN_PAGE_UNLOADED = 'LOGIN_PAGE_UNLOADED';
export const REGISTER_PAGE_UNLOADED = 'REGISTER_PAGE_UNLOADED';
export const ASYNC_START = 'ASYNC_START';
export const ASYNC_END = 'ASYNC_END';
export const UPDATE_FIELD_AUTH = 'UPDATE_FIELD_AUTH';

/**
 * In Redux a single action type carried a promise payload on the way in and the
 * resolved payload on the way out. NgRx effects need a distinct trigger, so each
 * async action gets a `_REQUESTED` counterpart; the resolved action keeps the
 * original type above so reducer behavior is identical.
 */
export const APP_LOAD_REQUESTED = 'APP_LOAD_REQUESTED';
export const LOGIN_REQUESTED = 'LOGIN_REQUESTED';
export const REGISTER_REQUESTED = 'REGISTER_REQUESTED';
