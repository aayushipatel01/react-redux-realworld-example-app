import { NgFor, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

/** Ported from src/components/Home/Tags.js. */
@Component({
  selector: 'app-tags',
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <div class="tag-list" *ngIf="tags; else loading">
      <a
        href=""
        class="tag-default tag-pill"
        *ngFor="let tag of tags"
        (click)="onClick($event, tag)"
        >{{ tag }}</a
      >
    </div>
    <ng-template #loading><div>Loading Tags...</div></ng-template>
  `,
})
export class TagsComponent {
  @Input() tags: string[] | null = null;
  @Output() readonly clickTag = new EventEmitter<string>();

  onClick(event: Event, tag: string): void {
    event.preventDefault();
    this.clickTag.emit(tag);
  }
}
