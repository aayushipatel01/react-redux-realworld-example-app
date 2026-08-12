import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Comment, User } from '../../core/models';
import { DeleteButtonComponent } from './delete-button.component';

/** Ported from src/components/Article/Comment.js. */
@Component({
  selector: 'app-comment',
  standalone: true,
  imports: [RouterLink, DeleteButtonComponent],
  templateUrl: './comment.component.html',
})
export class CommentComponent {
  @Input({ required: true }) comment!: Comment;
  @Input() currentUser: User | null = null;
  @Output() readonly deleteComment = new EventEmitter<number>();

  get show(): boolean {
    return !!this.currentUser && this.currentUser.username === this.comment.author.username;
  }

  get postedAt(): string {
    return new Date(this.comment.createdAt).toDateString();
  }
}
