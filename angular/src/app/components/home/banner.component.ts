import { LowerCasePipe, NgIf } from '@angular/common';
import { Component, Input } from '@angular/core';

/** Ported from src/components/Home/Banner.js. */
@Component({
  selector: 'app-banner',
  standalone: true,
  imports: [LowerCasePipe, NgIf],
  template: `
    <div class="banner" *ngIf="!token">
      <div class="container">
        <h1 class="logo-font">{{ appName | lowercase }}</h1>
        <p>A place to share your knowledge.</p>
      </div>
    </div>
  `,
})
export class BannerComponent {
  @Input() appName = '';
  @Input() token: string | null = null;
}
