import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgIf } from '@angular/common';

/** Ported from src/components/Article/DeleteButton.js. */
@Component({
  selector: 'app-delete-button',
  standalone: true,
  imports: [NgIf],
  template: `
    <span class="mod-options" *ngIf="show">
      <i class="ion-trash-a" (click)="delete.emit()"></i>
    </span>
  `,
})
export class DeleteButtonComponent {
  @Input() show = false;
  @Output() readonly delete = new EventEmitter<void>();
}
