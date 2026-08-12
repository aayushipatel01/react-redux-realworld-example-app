import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { Component, Input, OnDestroy, OnInit, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, combineLatest, map } from 'rxjs';

import {
  addTag,
  articleSubmittedRequested,
  editorPageLoadedRequested,
  editorPageUnloaded,
  removeTag,
  updateFieldEditor,
} from '../../store/editor.actions';
import {
  selectEditorArticleSlug,
  selectEditorBody,
  selectEditorDescription,
  selectEditorErrors,
  selectEditorInProgress,
  selectEditorTagInput,
  selectEditorTagList,
  selectEditorTitle,
} from '../../store/selectors';
import { ListErrorsComponent } from '../list-errors/list-errors.component';

interface EditorViewModel {
  articleSlug: string;
  title: string;
  description: string;
  body: string;
  tagInput: string;
  tagList: string[];
  inProgress: boolean;
  errors: { [key: string]: string[] } | null;
}

/** Ported from src/components/Editor.js. */
@Component({
  selector: 'app-editor',
  standalone: true,
  imports: [AsyncPipe, NgFor, NgIf, ListErrorsComponent],
  templateUrl: './editor.component.html',
})
export class EditorComponent implements OnInit, OnDestroy {
  private readonly store = inject(Store);
  private loadDispatched = false;

  readonly vm$: Observable<EditorViewModel> = combineLatest([
    this.store.select(selectEditorArticleSlug),
    this.store.select(selectEditorTitle),
    this.store.select(selectEditorDescription),
    this.store.select(selectEditorBody),
    this.store.select(selectEditorTagInput),
    this.store.select(selectEditorTagList),
    this.store.select(selectEditorInProgress),
    this.store.select(selectEditorErrors),
  ]).pipe(
    map(([articleSlug, title, description, body, tagInput, tagList, inProgress, errors]) => ({
      articleSlug,
      title,
      description,
      body,
      tagInput,
      tagList,
      inProgress,
      errors,
    })),
  );

  /**
   * `/editor/:slug` binds the route param through `withComponentInputBinding`. React loaded
   * in `componentWillMount` and, in `componentWillReceiveProps`, unloaded before reloading
   * when the slug changed to another article.
   */
  @Input() set slug(slug: string | undefined) {
    if (this.loadDispatched && slug) {
      this.store.dispatch(editorPageUnloaded());
    }
    this.store.dispatch(editorPageLoadedRequested({ slug: slug ?? null }));
    this.loadDispatched = true;
  }

  ngOnInit(): void {
    // `/editor` has no slug param, so the input setter never runs for a new article.
    if (!this.loadDispatched) {
      this.store.dispatch(editorPageLoadedRequested({ slug: null }));
      this.loadDispatched = true;
    }
  }

  changeField(key: 'title' | 'description' | 'body' | 'tagInput', value: string): void {
    this.store.dispatch(updateFieldEditor({ key, value }));
  }

  /** `watchForEnter`: React added the tag on keyup of keyCode 13. */
  watchForEnter(event: Event): void {
    event.preventDefault();
    this.store.dispatch(addTag());
  }

  removeTag(tag: string): void {
    this.store.dispatch(removeTag({ tag }));
  }

  submitForm(vm: EditorViewModel): void {
    this.store.dispatch(
      articleSubmittedRequested({
        slug: vm.articleSlug,
        article: {
          title: vm.title,
          description: vm.description,
          body: vm.body,
          tagList: vm.tagList,
        },
      }),
    );
  }

  ngOnDestroy(): void {
    this.store.dispatch(editorPageUnloaded());
  }
}
