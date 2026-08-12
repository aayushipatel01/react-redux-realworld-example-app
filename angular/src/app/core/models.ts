export interface User {
  email: string;
  token: string;
  username: string;
  bio?: string | null;
  image?: string | null;
}

export interface UserResponse {
  user: User;
}

/** The fields src/components/Editor.js sent to `Articles.create` / `Articles.update`. */
export interface ArticleFields {
  title: string;
  description: string;
  body: string;
  tagList: string[];
}

/**
 * The `slug` the `common` reducer reads plus the fields the editor seeds its form from;
 * the article feature slice fills in the rest when it is migrated.
 */
export interface Article extends Partial<ArticleFields> {
  slug: string;
}

export interface ArticleResponse {
  article: Article;
}

export interface ErrorResponse {
  errors: { [key: string]: string[] };
}
