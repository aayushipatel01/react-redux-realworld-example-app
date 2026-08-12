import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { User } from '../../core/models';

/** Ported from src/components/Article/CommentInput.js. */
@Component({
  selector: 'app-comment-input',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './comment-input.component.html',
})
export class CommentInputComponent {
  @Input({ required: true }) currentUser!: User;
  @Output() readonly addComment = new EventEmitter<string>();

  /** React kept the textarea value in `this.state.body`. */
  body = '';

  createComment(): void {
    const body = this.body;
    this.body = '';
    this.addComment.emit(body);
  }
}
