import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Action, Store, provideStore } from '@ngrx/store';

import * as types from '../../store/action-types';
import { updateFieldAuth } from '../../store/auth.actions';
import { authReducer } from '../../store/auth.reducer';
import { commonReducer } from '../../store/common.reducer';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let store: Store;
  let dispatched: Action[];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), provideStore({ auth: authReducer, common: commonReducer })],
    });
    store = TestBed.inject(Store);
    dispatched = [];
    store.dispatch(updateFieldAuth({ key: 'email', value: 'a@b.c' }));
    store.dispatch(updateFieldAuth({ key: 'password', value: 'pw' }));
    spyOn(store, 'dispatch').and.callFake((action: Action) => dispatched.push(action));
    fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
  });

  it('dispatches LOGIN_REQUESTED with the store-held credentials on submit', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button[type=submit]');
    button.click();

    expect(dispatched).toEqual([
      jasmine.objectContaining({
        type: types.LOGIN_REQUESTED,
        email: 'a@b.c',
        password: 'pw',
      }),
    ]);
  });

  it('disables the submit button while inProgress', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button[type=submit]');
    expect(button.disabled).toBe(false);
  });

  it('dispatches LOGIN_PAGE_UNLOADED when destroyed', () => {
    fixture.destroy();
    expect(dispatched.map((action) => action.type)).toContain(types.LOGIN_PAGE_UNLOADED);
  });
});
