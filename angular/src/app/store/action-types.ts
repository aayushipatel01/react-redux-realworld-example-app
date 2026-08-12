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
export const HOME_PAGE_LOADED = 'HOME_PAGE_LOADED';
export const CHANGE_TAB = 'CHANGE_TAB';
export const APPLY_TAG_FILTER = 'APPLY_TAG_FILTER';
export const SET_PAGE = 'SET_PAGE';
export const ARTICLE_FAVORITED = 'ARTICLE_FAVORITED';
export const ARTICLE_UNFAVORITED = 'ARTICLE_UNFAVORITED';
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
export const SETTINGS_SAVED_REQUESTED = 'SETTINGS_SAVED_REQUESTED';
export const HOME_PAGE_LOADED_REQUESTED = 'HOME_PAGE_LOADED_REQUESTED';
export const CHANGE_TAB_REQUESTED = 'CHANGE_TAB_REQUESTED';
export const APPLY_TAG_FILTER_REQUESTED = 'APPLY_TAG_FILTER_REQUESTED';
export const SET_PAGE_REQUESTED = 'SET_PAGE_REQUESTED';
export const ARTICLE_FAVORITED_REQUESTED = 'ARTICLE_FAVORITED_REQUESTED';
export const ARTICLE_UNFAVORITED_REQUESTED = 'ARTICLE_UNFAVORITED_REQUESTED';
