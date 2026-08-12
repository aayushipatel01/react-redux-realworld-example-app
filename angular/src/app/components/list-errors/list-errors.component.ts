import { NgFor, NgIf } from '@angular/common';
import { Component, Input } from '@angular/core';

/** Ported from src/components/ListErrors.js. */
@Component({
  selector: 'app-list-errors',
  standalone: true,
  template: `
    <ul class="error-messages" *ngIf="errors">
      <li *ngFor="let key of keys">{{ key }} {{ errors![key] }}</li>
    </ul>
  `,
  imports: [NgIf, NgFor],
})
export class ListErrorsComponent {
  @Input() errors: { [key: string]: string[] } | null = null;

  get keys(): string[] {
    return this.errors ? Object.keys(this.errors) : [];
  }
}
