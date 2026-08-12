import { NgFor } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

import { Comment, User } from '../../core/models';
import { CommentComponent } from './comment.component';

/** Ported from src/components/Article/CommentList.js. */
@Component({
  selector: 'app-comment-list',
  standalone: true,
  imports: [NgFor, CommentComponent],
  template: `
    <div>
      <app-comment
        *ngFor="let comment of comments; trackBy: trackById"
        [comment]="comment"
        [currentUser]="currentUser"
        (deleteComment)="deleteComment.emit($event)"
      ></app-comment>
    </div>
  `,
})
export class CommentListComponent {
  @Input() comments: Comment[] = [];
  @Input() currentUser: User | null = null;
  @Output() readonly deleteComment = new EventEmitter<number>();

  trackById(_index: number, comment: Comment): number {
    return comment.id;
  }
}
