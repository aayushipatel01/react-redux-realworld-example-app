import { NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Comment, User } from '../../core/models';
import { ListErrorsComponent } from '../list-errors/list-errors.component';
import { CommentInputComponent } from './comment-input.component';
import { CommentListComponent } from './comment-list.component';

/** Ported from src/components/Article/CommentContainer.js. */
@Component({
  selector: 'app-comment-container',
  standalone: true,
  imports: [NgIf, RouterLink, ListErrorsComponent, CommentInputComponent, CommentListComponent],
  templateUrl: './comment-container.component.html',
})
export class CommentContainerComponent {
  @Input() comments: Comment[] = [];
  @Input() errors: { [key: string]: string[] } | null = null;
  @Input() currentUser: User | null = null;
  @Output() readonly addComment = new EventEmitter<string>();
  @Output() readonly deleteComment = new EventEmitter<number>();
}
