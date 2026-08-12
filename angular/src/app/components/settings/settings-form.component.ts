import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { User } from '../../core/models';

interface SettingsFormState {
  image: string;
  username: string;
  bio: string | null;
  email: string;
  password: string;
}

/** Ported from the `SettingsForm` component in src/components/Settings.js. */
@Component({
  selector: 'app-settings-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './settings-form.component.html',
})
export class SettingsFormComponent {
  /**
   * React read `this.state.inProgress`, which the form never set, so its submit button was
   * never disabled; the flag lives in the settings state and is passed in here instead.
   */
  @Input() inProgress = false;
  @Output() readonly submitForm = new EventEmitter<Partial<User>>();

  state: SettingsFormState = { image: '', username: '', bio: null, email: '', password: '' };

  /** React seeded the form in `componentWillMount` and re-seeded in `componentWillReceiveProps`. */
  @Input() set currentUser(currentUser: User | null) {
    if (currentUser) {
      this.state = {
        ...this.state,
        image: currentUser.image || '',
        username: currentUser.username,
        bio: currentUser.bio ?? null,
        email: currentUser.email,
      };
    }
  }

  updateState<K extends keyof SettingsFormState>(field: K, value: SettingsFormState[K]): void {
    this.state = { ...this.state, [field]: value };
  }

  onSubmit(): void {
    const user: Partial<User> & { password?: string } = { ...this.state };

    if (!user.password) {
      delete user.password;
    }

    this.submitForm.emit(user);
  }
}
