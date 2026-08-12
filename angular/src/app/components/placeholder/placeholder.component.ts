import { Component, Input } from '@angular/core';

/**
 * Stand-in for the feature pages of src/components that are migrated in later tasks, so
 * every route from src/components/App.js resolves. `title` comes from the route `data`
 * via `withComponentInputBinding`.
 */
@Component({
  selector: 'app-placeholder',
  standalone: true,
  template: `
    <div class="container page">
      <h1>{{ title }}</h1>
      <p>This page has not been migrated to Angular yet.</p>
    </div>
  `,
})
export class PlaceholderComponent {
  @Input() title = '';
}
