import { NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

import { Profile } from '../../core/models';

/** Ported from the `FollowUserButton` component in src/components/Profile.js. */
@Component({
  selector: 'app-follow-user-button',
  standalone: true,
  imports: [NgIf],
  template: `
    <button *ngIf="!isUser" [class]="classes" (click)="handleClick($event)">
      <i class="ion-plus-round"></i>
      &nbsp;
      {{ user?.following ? 'Unfollow' : 'Follow' }} {{ user?.username }}
    </button>
  `,
})
export class FollowUserButtonComponent {
  @Input() isUser = false;
  @Input() user: Profile | null = null;
  @Output() readonly follow = new EventEmitter<string>();
  @Output() readonly unfollow = new EventEmitter<string>();

  get classes(): string {
    return `btn btn-sm action-btn ${
      this.user?.following ? 'btn-secondary' : 'btn-outline-secondary'
    }`;
  }

  handleClick(event: Event): void {
    event.preventDefault();

    if (!this.user) {
      return;
    }

    if (this.user.following) {
      this.unfollow.emit(this.user.username);
    } else {
      this.follow.emit(this.user.username);
    }
  }
}
