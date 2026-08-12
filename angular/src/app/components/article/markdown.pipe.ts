import { Pipe, PipeTransform } from '@angular/core';
import { marked } from 'marked';

/**
 * React rendered the article body with `marked(article.body, { sanitize: true })` into
 * `dangerouslySetInnerHTML`. `marked` dropped its own `sanitize` option, so the output is
 * bound through `[innerHTML]`, which Angular's DomSanitizer strips instead.
 */
@Pipe({ name: 'markdown', standalone: true })
export class MarkdownPipe implements PipeTransform {
  transform(body: string | null | undefined): string {
    return body ? (marked.parse(body) as string) : '';
  }
}
