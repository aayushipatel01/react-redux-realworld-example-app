import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Action, Store, provideStore } from '@ngrx/store';

import * as types from '../../store/action-types';
import { register, updateFieldAuth } from '../../store/auth.actions';
import { authReducer } from '../../store/auth.reducer';
import { commonReducer } from '../../store/common.reducer';
import { RegisterComponent } from './register.component';

describe('RegisterComponent', () => {
  let fixture: ComponentFixture<RegisterComponent>;
  let store: Store;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RegisterComponent],
      providers: [provideRouter([]), provideStore({ auth: authReducer, common: commonReducer })],
    });
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(RegisterComponent);
    fixture.detectChanges();
  });

  it('dispatches REGISTER_REQUESTED on submit', () => {
    store.dispatch(updateFieldAuth({ key: 'username', value: 'u' }));
    store.dispatch(updateFieldAuth({ key: 'email', value: 'a@b.c' }));
    store.dispatch(updateFieldAuth({ key: 'password', value: 'pw' }));
    fixture.detectChanges();

    const dispatched: Action[] = [];
    spyOn(store, 'dispatch').and.callFake((action: Action) => dispatched.push(action));
    fixture.nativeElement.querySelector('button[type=submit]').click();

    expect(dispatched).toEqual([
      jasmine.objectContaining({
        type: types.REGISTER_REQUESTED,
        username: 'u',
        email: 'a@b.c',
        password: 'pw',
      }),
    ]);
  });

  it('renders API errors through ListErrorsComponent', () => {
    store.dispatch(register({ payload: { errors: { email: ['is invalid'] } }, error: true }));
    fixture.detectChanges();

    const items = fixture.nativeElement.querySelectorAll('ul.error-messages li');
    expect(items.length).toBe(1);
    expect(items[0].textContent.trim()).toBe('email is invalid');
  });

  it('survives an error action with an empty body', () => {
    expect(() => store.dispatch(register({ payload: null, error: true }))).not.toThrow();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ul.error-messages')).toBeNull();
  });
});
