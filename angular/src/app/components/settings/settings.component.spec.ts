import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Action, Store, provideStore } from '@ngrx/store';

import * as types from '../../store/action-types';
import { appLoad, asyncStart } from '../../store/auth.actions';
import { authReducer } from '../../store/auth.reducer';
import { commonReducer } from '../../store/common.reducer';
import { settingsReducer } from '../../store/settings.reducer';
import { SettingsComponent } from './settings.component';

const user = { email: 'a@b.c', token: 't', username: 'jane', bio: 'hi', image: null };

describe('SettingsComponent', () => {
  let fixture: ComponentFixture<SettingsComponent>;
  let store: Store;
  let dispatched: Action[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [SettingsComponent],
      providers: [
        provideRouter([]),
        provideStore({ auth: authReducer, common: commonReducer, settings: settingsReducer }),
      ],
    });
    store = TestBed.inject(Store);
    dispatched = [];
    store.dispatch(appLoad({ token: 't', payload: { user } }));
    spyOn(store, 'dispatch').and.callFake((action: Action) => dispatched.push(action));
    fixture = TestBed.createComponent(SettingsComponent);
    fixture.detectChanges();
  });

  const inputs = (): HTMLInputElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('input, textarea'));

  it('seeds the form from the current user', () => {
    expect(inputs().map((input) => input.value)).toEqual(['', 'jane', 'hi', 'a@b.c', '']);
  });

  it('leaves the submit button enabled after the APP_LOAD request', () => {
    (store.dispatch as jasmine.Spy).and.callThrough();
    store.dispatch(asyncStart({ subtype: types.APP_LOAD }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('button[type=submit]').disabled).toBe(false);
  });

  it('dispatches SETTINGS_SAVED_REQUESTED without an empty password', () => {
    fixture.nativeElement.querySelector('button[type=submit]').click();

    expect(dispatched).toEqual([
      jasmine.objectContaining({
        type: types.SETTINGS_SAVED_REQUESTED,
        user: { image: '', username: 'jane', bio: 'hi', email: 'a@b.c' },
      }),
    ]);
  });

  it('includes the password once it is typed', () => {
    const password = inputs()[4];
    password.value = 'new-pw';
    password.dispatchEvent(new Event('input'));
    fixture.nativeElement.querySelector('button[type=submit]').click();

    expect(dispatched[0]).toEqual(
      jasmine.objectContaining({
        user: { image: '', username: 'jane', bio: 'hi', email: 'a@b.c', password: 'new-pw' },
      }),
    );
  });

  it('dispatches LOGOUT from the logout button and SETTINGS_PAGE_UNLOADED on destroy', () => {
    fixture.nativeElement.querySelector('button.btn-outline-danger').click();
    fixture.destroy();

    expect(dispatched.map((action) => action.type)).toEqual([
      types.LOGOUT,
      types.SETTINGS_PAGE_UNLOADED,
    ]);
  });
});
